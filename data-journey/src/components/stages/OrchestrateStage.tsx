"use client";

import React, { useState } from "react";
import { Ban, CheckCircle2, Circle, Loader2, RotateCw, XCircle } from "lucide-react";
import { useJourney } from "../../context/JourneyContext";
import { useStepper } from "../../hooks/useStepper";
import { planRun, TASKS, type Frame, type Scenario, type TaskStatus } from "../../lib/dag";
import { createRandomDrafts } from "../../lib/drafts";
import { runPipeline, runQualityTests, sumBy } from "../../lib/pipeline";
import { plural, rupees } from "../../lib/format";
import { ToolMap } from "../ToolMap";
import { ReconciliationPanel } from "../ReconciliationPanel";
import { Button, Choice, Code, DataTable, NotReady, Panel } from "../ui";

const OVERNIGHT_ORDERS = 5;
const STEP_MS = 450;

const STATUS: Record<TaskStatus, { label: string; Icon: typeof Circle; className: string }> = {
  waiting: { label: "Waiting", Icon: Circle, className: "text-text-muted border-panel-border" },
  running: { label: "Running", Icon: Loader2, className: "text-blue-500 border-blue-500 bg-blue-500/10" },
  retrying: { label: "Retrying", Icon: RotateCw, className: "text-amber-500 border-amber-500 bg-amber-500/10" },
  success: { label: "Success", Icon: CheckCircle2, className: "text-emerald-500 border-emerald-500/50 bg-emerald-500/10" },
  failed: { label: "Failed", Icon: XCircle, className: "text-red-500 border-red-500 bg-red-500/10" },
  skipped: { label: "Skipped", Icon: Ban, className: "text-text-muted border-panel-border border-dashed" },
};

const SCENARIOS: { value: Scenario; label: string }[] = [
  { value: "HEALTHY", label: "Nothing goes wrong" },
  { value: "NETWORK", label: "Network drops" },
  { value: "SCHEMA", label: "Source renames a column" },
];

interface RunRecord {
  id: number;
  result: string;
  records: number;
  total: number;
  isOk: boolean;
}

export const OrchestrateStage = () => {
  const { journey, dispatch, config, isEli5Mode } = useJourney();
  const { orders, seq, watermark, gold, silver } = journey;
  const [scenario, setScenario] = useState<Scenario>("HEALTHY");
  const [frames, setFrames] = useState<Frame[]>([]);
  const [history, setHistory] = useState<RunRecord[]>([]);
  const { step, isRunning, start } = useStepper();

  if (orders.length === 0) return <NotReady message="Record at least one order so there is something to run." goTo="CAPTURE" />;

  const frame = frames[step - 1];
  const last = history[0];
  const pendingChanges = Math.max(0, seq - watermark);

  const run = () => {
    const plan = planRun(scenario);
    setFrames(plan);
    start(plan.length, STEP_MS, () => {
      const isOk = scenario !== "SCHEMA";
      const dropsConnection = scenario === "NETWORK";
      // A failed run publishes nothing, so the dashboard keeps its last good numbers.
      const served = isOk ? runPipeline(journey, dropsConnection).gold : gold;
      if (isOk) dispatch({ type: "RUN_PIPELINE", dropsConnection });
      setHistory((runs) => [
        {
          id: runs.length + 1,
          isOk,
          result: isOk ? (dropsConnection ? "Success after 1 retry" : "Success") : "Failed: column missing",
          records: served?.facts.length ?? 0,
          total: sumBy(served?.facts ?? [], (f) => f.amount),
        },
        ...runs,
      ]);
    });
  };

  return (
    <>
      <Panel
        title={isEli5Mode ? "The robot's to-do list" : "nightly_orders"}
        subtitle={`Scheduled for 02:00 every day. ${plural(pendingChanges, "change")} waiting at the source.`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled={isRunning} onClick={() => dispatch({ type: "ADD_ORDERS", drafts: createRandomDrafts(config, OVERNIGHT_ORDERS, false), cities: config.cities })}>+{OVERNIGHT_ORDERS} orders overnight</Button>
            <Button disabled={isRunning} onClick={run}>{isRunning ? "Running..." : "Run now"}</Button>
          </div>
        }
      >
        <Choice label="What happens tonight" value={scenario} onChange={setScenario} disabled={isRunning} options={SCENARIOS} />
        <ol className="mt-4 grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-6 gap-3" aria-label="Tasks in the order they run">
          {TASKS.map((task, i) => {
            const { label, Icon, className } = STATUS[frame?.[task.id] ?? "waiting"];
            return (
              <li key={task.id} className={`p-3 rounded-xl border transition-colors ${className}`}>
                <span className="flex items-center gap-2 text-xs font-semibold">
                  <Icon size={16} className={label === "Running" ? "animate-spin" : ""} aria-hidden="true" />{label}
                </span>
                <span className="block mt-2 text-sm font-semibold text-text-main">{i + 1}. {task.name}</span>
                <span className="block text-xs text-text-muted mt-0.5">{task.does}</span>
              </li>
            );
          })}
        </ol>
        {last && !isRunning && (
          <p role="status" className="mt-4 text-sm text-text-main">
            {last.isOk
              ? <><strong>{last.result}.</strong> <span className="text-text-muted">Run it again without adding orders: the total won&apos;t move. That is idempotency.</span></>
              : <><strong>The run failed and the team was alerted.</strong> <span className="text-text-muted">Retrying couldn&apos;t bring a renamed column back, so everything after it was skipped. The dashboard still shows the last good numbers, not broken ones.</span></>}
          </p>
        )}
      </Panel>

      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="Run history">
          {history.length === 0 ? <p className="text-sm text-text-muted">No runs yet.</p> : (
            <DataTable caption="Run history" maxHeight="max-h-60" headers={["Run", "Result", "Records", "Dashboard total"]} rows={history.map((r) => ({ key: String(r.id), tone: r.isOk ? undefined : "bad", cells: [r.id, r.result, r.records, rupees(r.total)] }))} />
          )}
        </Panel>
        <Panel title="Data quality tests" subtitle="Run on what the dashboard is serving now.">
          {!silver || !gold ? <p className="text-sm text-text-muted">Nothing published yet.</p> : (
            <ul className="space-y-2 text-sm">
              {runQualityTests(silver, gold).map((test) => (
                <li key={test.name} className="flex items-start gap-2 text-text-main">
                  {test.passed ? <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" aria-label="Passed" /> : <XCircle size={16} className="text-red-500 shrink-0 mt-0.5" aria-label="Failed" />}
                  <span><code className="text-xs">{test.name}</code><span className="block text-xs text-text-muted">{test.meaning}</span></span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      {gold && <ReconciliationPanel />}
      <ToolMap />
      <Code title="The same pipeline in Airflow (Python)">{`from datetime import datetime, timedelta
from airflow.sdk import dag, task

@dag(
    schedule="0 2 * * *",
    start_date=datetime(2026, 1, 1),
    catchup=False,
    default_args={"retries": 2, "retry_delay": timedelta(minutes=5)},
)
def nightly_orders():
    @task(retries=0)  # a wrong schema won't fix itself
    def check_source(): ...

    @task
    def ingest(): ...

    @task
    def clean(): ...

    @task
    def model(): ...

    @task(retries=0)
    def test(): ...

    @task
    def refresh(): ...

    check_source() >> ingest() >> clean() >> model() >> test() >> refresh()

nightly_orders()`}</Code>
    </>
  );
};
