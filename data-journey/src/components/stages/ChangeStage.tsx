"use client";

import React, { useState } from "react";
import { useJourney } from "../../context/JourneyContext";
import { getBronzeRows, latestBy, sumBy } from "../../lib/pipeline";
import { rupees, shortDateTime } from "../../lib/format";
import { ReconciliationPanel } from "../ReconciliationPanel";
import { Button, Code, DataTable, NotReady, Panel } from "../ui";

export const ChangeStage = () => {
  const { journey, dispatch, config } = useJourney();
  const { orders, customers, gold, loads, watermark, seq } = journey;
  const [before, setBefore] = useState<number | null>(null);

  if (!gold) return <NotReady message="Get your first order onto the dashboard, then come back and change it." goTo="MODEL" />;

  const order = orders[0];
  const { customerId, customer } = order;
  const current = customers.findLast((c) => c.customerId === customerId);
  const nextCity = config.cities[(config.cities.indexOf(current?.city ?? "") + 1) % config.cities.length];
  const place = config.fields.city.toLowerCase();

  const feed = [
    ...orders.filter((o) => o.seq > watermark).map((o) => ({
      seq: o.seq,
      op: o.status === "RETURNED" ? "UPDATE" : "INSERT",
      what: `${o.id}: ${o.status === "RETURNED" ? "status PLACED to RETURNED" : `new, ${rupees(o.price)}`}`,
    })),
    ...customers.filter((c) => c.seq > watermark).map((c) => ({
      seq: c.seq,
      op: c.validFrom ? "UPDATE" : "INSERT",
      what: `${c.name}: ${place} is now ${c.city}`,
    })),
  ].sort((a, b) => a.seq - b.seq);

  const total = sumBy(gold.facts, (f) => f.amount);
  // What a pipeline that only appends would report: every distinct version that has a price.
  const versions = latestBy(getBronzeRows(loads), (row) => `${row.orderId}|${row.seq}`);
  const appendedTotal = sumBy(versions, (row) => row.price ?? 0);
  const history = gold.dimCustomer.filter((d) => d.customerId === customerId);
  const isMoveProcessed = history.length > 1;

  const process = () => {
    setBefore(total);
    dispatch({ type: "RUN_PIPELINE", dropsConnection: false });
  };

  return (
    <>
      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="1. Change something at the source" subtitle="These happen in the app. The dashboard doesn't know yet.">
          <div className="flex flex-col gap-3">
            <Button variant="secondary" disabled={order.status === "RETURNED"} onClick={() => dispatch({ type: "RETURN_ORDER", orderId: order.id })}>
              {order.status === "RETURNED" ? `${order.id} has been returned` : `Return ${order.id} and refund ${rupees(order.price)}`}
            </Button>
            <Button variant="secondary" onClick={() => dispatch({ type: "MOVE_CUSTOMER", customerId, city: nextCity, movedAt: new Date().toISOString() })}>
              Move {customer} from {current?.city} to {nextCity}
            </Button>
          </div>
        </Panel>
        <Panel title="2. Process only what changed" subtitle={`The change feed: everything after number ${watermark}.`} action={<Button disabled={seq <= watermark} onClick={process}>Process changes</Button>}>
          {feed.length === 0 ? (
            <p className="text-sm text-text-muted">No changes waiting.</p>
          ) : (
            <DataTable caption="Change feed" maxHeight="max-h-48" headers={["No.", "Type", "Change"]} rows={feed.map((f) => ({ key: String(f.seq), cells: [f.seq, f.op, f.what] }))} />
          )}
          {before !== null && feed.length === 0 && <p role="status" className="mt-3 text-sm text-text-main"><strong>Dashboard total: {rupees(before)} before, {rupees(total)} now.</strong></p>}
        </Panel>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="Refunds: MERGE, don't append" subtitle="A returned order reaches the pipeline twice: once when placed, once when returned.">
          <DataTable
            caption="Merge compared with append"
            headers={["Method", "What it does", "Total"]}
            rows={[
              { key: "append", tone: appendedTotal === total ? undefined : "bad", cells: ["Append", "Adds a second row", rupees(appendedTotal)] },
              { key: "merge", tone: "good", cells: ["MERGE", "Updates the same row", rupees(total)] },
            ]}
          />
          <p className="mt-3 text-sm text-text-muted">{appendedTotal === total ? "Both agree until something changes. Return the order and process it to see them split." : `Appending would overstate the total by ${rupees(appendedTotal - total)}.`}</p>
        </Panel>
        <Panel title="Moves: keep the history" subtitle={<><span className="font-mono">{config.model.customer}</span>, versions of {customer}</>}>
          <DataTable
            caption="Customer history"
            headers={["Key", config.fields.city, "Valid from", "Valid to", "Current", "Net sales"]}
            rows={history.map((d) => ({
              key: String(d.key),
              tone: isMoveProcessed && d.isCurrent ? "good" : undefined,
              cells: [d.key, d.city, d.validFrom ? shortDateTime(d.validFrom) : "Start", d.validTo ? shortDateTime(d.validTo) : "Open", d.isCurrent ? "Yes" : "No", rupees(sumBy(gold.facts.filter((f) => f.customerKey === d.key), (f) => f.amount))],
            }))}
          />
          <p className="mt-3 text-sm text-text-muted">{isMoveProcessed ? `Past sales stay with ${history[0].city}. Overwriting the ${place} (Type 1) would have moved them all to ${history.at(-1)?.city} and changed last month's report.` : `Move ${customer} and process it: a second version appears instead of overwriting the first.`}</p>
        </Panel>
      </div>
      <ReconciliationPanel />
      <Code title="MERGE for the fact table (SQL)">{`merge into ${config.model.fact} t
using silver_changes s
   on t.order_id = s.order_id
when matched and s.change_no > t.change_no then
    update set status = s.status, amount = s.amount, change_no = s.change_no
when not matched then
    insert (order_id, customer_key, status, amount, change_no)
    values (s.order_id, s.customer_key, s.status, s.amount, s.change_no);`}</Code>
    </>
  );
};
