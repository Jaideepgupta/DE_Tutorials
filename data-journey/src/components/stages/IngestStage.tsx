"use client";

import React, { useState } from "react";
import type { LoadMode } from "../../types";
import { useJourney } from "../../context/JourneyContext";
import { useStepper } from "../../hooks/useStepper";
import { getBronzeRows, ingest } from "../../lib/pipeline";
import { plural } from "../../lib/format";
import { FreshnessPicker } from "../FreshnessPicker";
import { Button, Choice, Code, NotReady, Panel } from "../ui";

const STEP_MS = 700;
const LOG_TONE = { info: "text-text-main", bad: "text-red-500", good: "text-emerald-500" } as const;
type LogLine = { text: string; tone: keyof typeof LOG_TONE };

export const IngestStage = () => {
  const { journey, dispatch, config } = useJourney();
  const { orders, loads, watermark, seq } = journey;
  const [mode, setMode] = useState<LoadMode>("INCREMENTAL");
  const [network, setNetwork] = useState<"DROPS" | "STABLE">("DROPS");
  const [log, setLog] = useState<LogLine[]>([]);
  const { step, isRunning, start } = useStepper();

  if (orders.length === 0) {
    return <NotReady message="There is nothing to copy yet. Record an order first." goTo="CAPTURE" />;
  }

  const waiting = orders.filter((o) => o.seq > watermark).length;
  const bronzeCount = getBronzeRows(loads).length;
  const isUpToDate = mode === "INCREMENTAL" && seq <= watermark;

  const run = () => {
    const dropsConnection = network === "DROPS";
    const added = ingest(journey, mode, dropsConnection).loads.slice(loads.length);
    const lines: LogLine[] = [
      { tone: "info", text: mode === "FULL" ? "SELECT * FROM orders" : `SELECT * FROM orders WHERE change_no > ${watermark}` },
      ...added.flatMap((load): LogLine[] =>
        load.status === "PARTIAL"
          ? [
              { tone: "bad", text: `Attempt 1: connection lost after ${plural(load.rows.length, "row")} landed` },
              { tone: "info", text: "Retrying: sending every row again, because we can't be sure what arrived" },
            ]
          : [{ tone: "good", text: `Attempt ${load.attempt}: all ${plural(load.rows.length, "row")} landed` }]
      ),
      { tone: "info", text: `Watermark is now ${seq}` },
    ];
    setLog(lines);
    start(lines.length, STEP_MS, () => dispatch({ type: "INGEST", mode, dropsConnection }));
  };

  return (
    <>
      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="Set up the copy" subtitle={`${plural(waiting, "new or changed row")} waiting in ${config.tables.bronzeSource}.`}>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-text-main mb-2">How much to read</h3>
              <Choice label="How much to read" value={mode} onChange={setMode} disabled={isRunning} options={[{ value: "INCREMENTAL", label: "Only what's new" }, { value: "FULL", label: "Whole table" }]} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-text-main mb-2">Network</h3>
              <Choice label="Network" value={network} onChange={setNetwork} disabled={isRunning} options={[{ value: "DROPS", label: "Drops halfway" }, { value: "STABLE", label: "Stable" }]} />
            </div>
            <Button className="w-full" disabled={isRunning || isUpToDate} onClick={run}>
              {isRunning ? "Copying..." : isUpToDate ? "Nothing new to copy" : "Run the copy"}
            </Button>
            {isUpToDate && !isRunning && (
              <p className="text-sm text-text-muted">
                The watermark is at {watermark}, with nothing past it. Add orders in Capture, or try &ldquo;Whole table&rdquo; to see everything copied again.
              </p>
            )}
          </div>
        </Panel>
        <Panel title="What happened" subtitle={`${plural(bronzeCount, "row")} in raw storage for ${plural(orders.length, "source order")}.`}>
          {log.length === 0 ? (
            <p className="text-sm text-text-muted">Run the copy to see each step.</p>
          ) : (
            <ol role="log" className="font-mono text-xs space-y-2 bg-sub-bg border border-panel-border rounded-xl p-4">
              {log.slice(0, step).map((line) => <li key={line.text} className={LOG_TONE[line.tone]}>{line.text}</li>)}
            </ol>
          )}
          {!isRunning && bronzeCount > orders.length && (
            <p className="mt-4 text-sm text-text-muted">
              <strong className="text-text-main">{plural(bronzeCount - orders.length, "extra row")}.</strong>{" "}
              Raw storage holds more rows than there are orders. That is the price of never losing data, and Clean will deal with it.
            </p>
          )}
        </Panel>
      </div>
      <FreshnessPicker />
      <Code title="How this looks in Python">{`last_seq = read_watermark("orders")            # ${watermark}

rows = source.execute(
    "SELECT * FROM orders WHERE change_no > %s", [last_seq]
).fetchall()

if rows:
    write_json(rows, f"s3://lake/${config.tables.lakeFolder}/load_id={load_id}/")

    # Only after the write succeeds. The other order can lose rows for good.
    save_watermark("orders", max(r["change_no"] for r in rows))`}</Code>
    </>
  );
};
