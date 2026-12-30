"use client";

import React from "react";
import { Database, Zap } from "lucide-react";
import { useJourney } from "../../context/JourneyContext";
import { useStepper } from "../../hooks/useStepper";
import { netAmount, sumBy } from "../../lib/pipeline";
import { plural, rupees } from "../../lib/format";
import { Button, Code, DataTable, NotReady, Panel } from "../ui";

const PREVIEW_ROWS = 6;
const HOP_MS = 800;

const QueryRace = () => {
  const { journey, config } = useJourney();
  const { step, isRunning, start } = useStepper();
  const { orders, silver, gold } = journey;
  const { customerId, customer } = orders[0];
  const isDone = step > 0 && !isRunning;

  const keys = new Set(gold?.dimCustomer.filter((d) => d.customerId === customerId).map((d) => d.key));
  const sourceTotal = sumBy(orders.filter((o) => o.customerId === customerId), netAmount);
  const goldTotal = sumBy(gold?.facts.filter((f) => keys.has(f.customerKey)) ?? [], (f) => f.amount);
  const heldCount = silver?.quarantined.filter(({ row }) => row.customerId === customerId).length ?? 0;

  const lanes = [
    { name: "OLTP: the app's database", Icon: Database, total: sourceTotal, hops: [config.tables.oltpCustomers, config.tables.oltpOrders, config.tables.oltpPayments], note: "Reads whole rows, on the database customers are using." },
    { name: "OLAP: your star schema", Icon: Zap, total: goldTotal, hops: [config.model.customer, config.model.fact], note: "Reads only the columns it needs, on a separate system." },
  ];
  const longest = Math.max(...lanes.map((lane) => lane.hops.length));

  return (
    <Panel
      title="Now ask both the same question"
      subtitle={`What is the total for ${customer}?`}
      action={<Button disabled={isRunning} onClick={() => start(longest, HOP_MS)}>{isRunning ? "Running..." : "Run both"}</Button>}
    >
      <div className="grid md:grid-cols-2 gap-4">
        {lanes.map(({ name, Icon, hops, total, note }) => (
          <div key={name} className="border border-panel-border bg-sub-bg rounded-xl p-4">
            <h3 className="flex items-center gap-2 font-semibold text-text-main">
              <Icon size={18} className="text-blue-500" aria-hidden="true" />{name}
            </h3>
            <p className="text-xs text-text-muted mt-1">{note}</p>
            <ol className="mt-3 space-y-2 text-sm">
              {hops.map((hop, i) => (
                <li key={hop} className={`px-3 py-2 rounded-lg border transition-colors ${step > i ? "border-emerald-500/50 bg-emerald-500/10 text-text-main" : "border-panel-border text-text-muted"}`}>
                  {i + 1}. {hop}
                </li>
              ))}
            </ol>
            <p className="mt-3 flex justify-between text-sm text-text-muted min-h-6">
              Answer
              {(isDone || step > hops.length) && <strong className="text-emerald-500 text-base">{rupees(total)}</strong>}
            </p>
          </div>
        ))}
      </div>
      <p role="status" className="mt-4 text-sm text-text-muted">
        {isDone && sourceTotal !== goldTotal && (
          <strong className="block text-text-main mb-1">
            The answers differ by {rupees(Math.abs(sourceTotal - goldTotal))}
            {heldCount > 0
              ? `, because ${plural(heldCount, "order")} for ${customer} arrived with no price and went to quarantine. Serve shows this openly.`
              : ", because the source has changed since the last run."}
          </strong>
        )}
        The steps are slowed down to show the idea. They are not measured timings.
      </p>
    </Panel>
  );
};

export const ModelStage = () => {
  const { journey, dispatch, config } = useJourney();
  const { silver, gold } = journey;
  const { model, fields } = config;

  if (!silver) {
    return <NotReady message="There is no clean data to model yet. Run all four cleaning rules first." goTo="CLEAN" />;
  }

  return (
    <>
      <Panel
        title={gold ? "Your star schema" : "One flat table"}
        subtitle={gold
          ? "The grain of the fact table is one row per order. It joins straight to each dimension."
          : "Names repeat on every row, and there is nowhere to keep a customer's history."}
        action={<Button onClick={() => dispatch({ type: "BUILD_GOLD" })}>{gold ? "Rebuild from Silver" : "Build the star schema"}</Button>}
      >
        {!gold ? (
          <DataTable
            caption="Clean rows before modelling"
            headers={["ID", fields.customer, fields.product, fields.type, fields.price]}
            rows={silver.rows.slice(0, PREVIEW_ROWS).map((r) => ({ key: r.orderId, cells: [r.orderId, r.customer, r.product, r.type, rupees(r.price)] }))}
          />
        ) : (
          <div className="space-y-4">
            <div>
              <h3 className="font-mono text-sm text-blue-500 mb-2">{model.fact} ({plural(gold.facts.length, "row")})</h3>
              <DataTable
                caption="Fact table"
                maxHeight="max-h-60"
                headers={["order_id", "customer_key", "product_key", "type_key", "order_date", "amount"]}
                rows={gold.facts.map((f) => ({ key: f.orderId, cells: [f.orderId, f.customerKey, f.productKey, f.typeKey, f.date, rupees(f.amount)] }))}
              />
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <h3 className="font-mono text-sm text-fuchsia-500 mb-2">{model.customer}</h3>
                <DataTable
                  caption="Customer dimension"
                  maxHeight="max-h-48"
                  headers={["key", "name", fields.city.toLowerCase()]}
                  rows={gold.dimCustomer.map((d) => ({ key: String(d.key), cells: [d.key, d.name, d.city] }))}
                />
              </div>
              {[{ name: model.product, rows: gold.dimProduct }, { name: model.type, rows: gold.dimType }].map((dim) => (
                <div key={dim.name}>
                  <h3 className="font-mono text-sm text-fuchsia-500 mb-2">{dim.name}</h3>
                  <DataTable caption={dim.name} maxHeight="max-h-48" headers={["key", "name"]} rows={dim.rows.map((d) => ({ key: String(d.key), cells: [d.key, d.name] }))} />
                </div>
              ))}
            </div>
          </div>
        )}
      </Panel>
      {gold && <QueryRace />}
      <Code title="The dashboard's query (SQL)">{`select p.name, sum(f.amount) as revenue
from ${model.fact} f
join ${model.product} p on p.product_key = f.product_key
group by p.name
order by revenue desc;`}</Code>
    </>
  );
};
