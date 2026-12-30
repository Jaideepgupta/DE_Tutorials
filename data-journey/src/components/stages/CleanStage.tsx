"use client";

import React from "react";
import { Check, Play } from "lucide-react";
import { useJourney } from "../../context/JourneyContext";
import { getBronzeRows, latestBy, MACHINES, standardizeDate, standardizeName, type Machine } from "../../lib/pipeline";
import { plural, rupees } from "../../lib/format";
import { Button, Code, DataTable, NotReady, Panel } from "../ui";

const MACHINE_INFO: Record<Machine, { name: string; does: string }> = {
  DEDUPE: { name: "Remove repeats", does: "Keep the newest copy of each order" },
  STANDARDIZE: { name: "Standardise names", does: "RAHUL and rahul become Rahul" },
  VALIDATE: { name: "Check prices", does: "Quarantine rows with no price; never guess one" },
  FORMAT: { name: "Format dates", does: "30-12-2026 becomes 2026-12-30" },
};

export const CleanStage = () => {
  const { journey, dispatch, config } = useJourney();
  const { loads, machinesRun, silver } = journey;

  if (loads.length === 0) return <NotReady message="There is no raw data to clean yet." goTo="INGEST" />;

  const has = (machine: Machine) => machinesRun.includes(machine);
  const isDone = machinesRun.length === MACHINES.length;
  const bronze = getBronzeRows(loads);
  const kept = new Set(latestBy(bronze, (row) => row.orderId));
  // Sorted so repeats sit next to the row they repeat.
  const visible = (has("DEDUPE") ? [...kept] : [...bronze]).sort((a, b) => a.orderId.localeCompare(b.orderId, "en", { numeric: true }));

  const showPrice = (price: number | null) => {
    if (price !== null) return rupees(price);
    return has("VALIDATE") ? "NULL (quarantined)" : "NULL";
  };

  return (
    <>
      <div className="grid lg:grid-cols-5 gap-6">
        <Panel
          title="Cleaning rules"
          subtitle="Run them in any order. The result is always the same."
          className="lg:col-span-2"
          action={machinesRun.length > 0 && <Button variant="secondary" onClick={() => dispatch({ type: "RESTART_CLEANING" })}>Run again</Button>}
        >
          <ul className="space-y-3">
            {MACHINES.map((machine) => (
              <li key={machine}>
                <button
                  type="button"
                  disabled={has(machine)}
                  onClick={() => dispatch({ type: "RUN_MACHINE", machine })}
                  className={`w-full p-3 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors ${has(machine) ? "border-emerald-500/50 bg-emerald-500/10" : "border-panel-border bg-sub-bg hover:border-blue-500"}`}
                >
                  <span>
                    <span className="block text-sm font-semibold text-text-main">{MACHINE_INFO[machine].name}</span>
                    <span className="block text-xs text-text-muted mt-0.5">{MACHINE_INFO[machine].does}</span>
                  </span>
                  {has(machine)
                    ? <Check size={18} className="text-emerald-500 shrink-0" aria-label="Done" />
                    : <Play size={18} className="text-text-muted shrink-0" aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title={isDone ? "Clean rows" : "Raw rows, being cleaned"}
          subtitle={isDone ? "This is what Silver holds, plus the quarantined rows in amber." : `${plural(visible.length, "row")}. Red rows are repeats; amber rows have no price.`}
          className="lg:col-span-3"
        >
          <DataTable
            caption="Rows being cleaned"
            headers={["ID", config.fields.customer, config.fields.price, "Date"]}
            rows={visible.map((row, i) => ({
              key: `${row.orderId}-${i}`,
              tone: !kept.has(row) ? "bad" : row.price === null ? "warn" : isDone ? "good" : undefined,
              cells: [
                row.orderId,
                has("STANDARDIZE") ? standardizeName(row.customer) : row.customer,
                showPrice(row.price),
                has("FORMAT") ? standardizeDate(row.date) : row.date,
              ],
            }))}
          />
        </Panel>
      </div>
      {isDone && silver && (
        <Panel title="Silver is ready">
          <dl className="grid grid-cols-3 gap-4 text-center">
            {[
              { label: "Clean rows published", value: silver.rows.length, tone: "text-emerald-500" },
              { label: "Repeats removed", value: silver.duplicatesRemoved, tone: "text-text-main" },
              { label: "Quarantined", value: silver.quarantined.length, tone: "text-amber-500" },
            ].map((item) => (
              <div key={item.label} className="flex flex-col-reverse">
                <dt className="text-xs text-text-muted mt-1">{item.label}</dt>
                <dd className={`text-3xl font-bold ${item.tone}`}>{item.value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      )}
      <Code title="How this looks in dbt (SQL)">{`-- models/silver/orders.sql
with ranked as (
    select *,
        row_number() over (
            partition by order_id
            order by change_no desc
        ) as rn
    from {{ source('bronze', 'orders') }}
)
select
    order_id,
    initcap(trim(customer))            as customer,
    product,
    price,
    to_date(order_date, 'DD-MM-YYYY')  as order_date,
    status,
    change_no
from ranked
where rn = 1
  and price is not null   -- the rest go to silver.orders_quarantine`}</Code>
    </>
  );
};
