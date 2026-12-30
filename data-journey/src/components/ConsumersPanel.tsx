"use client";

import React, { useState } from "react";
import { useJourney } from "../context/JourneyContext";
import { maskName, pickForCampaign, summarizeCustomers, topCity } from "../lib/consumers";
import { rupees } from "../lib/format";
import { Choice, DataTable, Panel } from "./ui";

type Consumer = "ML" | "MARKETING" | "AGENT";
type Role = "ANALYST" | "LEAD";
const CAMPAIGN_SIZE = 3;

/** The dashboard isn't the only reader: everything here comes from the same Gold tables. */
export const ConsumersPanel = () => {
  const { journey: { gold }, config } = useJourney();
  const [consumer, setConsumer] = useState<Consumer>("ML");
  const [role, setRole] = useState<Role>("ANALYST");
  if (!gold) return null;

  const customers = summarizeCustomers(gold);
  const best = topCity(gold);
  const place = config.fields.city;
  const showName = (name: string) => (role === "LEAD" ? name : maskName(name));

  return (
    <Panel
      title="Who else uses this data?"
      subtitle="Dashboards are one reader. These three use the same Gold tables, so a mistake in Gold reaches all of them."
      action={<Choice label="Who is using the data" value={consumer} onChange={setConsumer} options={[{ value: "ML", label: "ML model" }, { value: "MARKETING", label: "Reverse ETL" }, { value: "AGENT", label: "AI agent" }]} />}
    >
      {consumer === "ML" && (
        <>
          <DataTable
            caption="Features for a machine learning model"
            maxHeight="max-h-60"
            headers={["Entity", "order_count", "avg_value", "return_rate"]}
            rows={customers.map((c) => ({ key: c.customerId, cells: [c.customerId, c.orders, rupees(c.averageValue), `${Math.round(c.returnRate * 100)}%`] }))}
          />
          <p className="mt-3 text-sm text-text-muted">One row per ID, summed up and ready for a model to learn from. It gets an ID, never a name, because it doesn&apos;t need one.</p>
        </>
      )}
      {consumer === "MARKETING" && (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <span className="text-sm text-text-muted">Signed in as</span>
            <Choice label="Role" value={role} onChange={setRole} options={[{ value: "ANALYST", label: "Analyst" }, { value: "LEAD", label: "Team lead" }]} />
          </div>
          <DataTable
            caption="List sent to an operational tool"
            headers={[config.fields.customer, place, "Records"]}
            rows={pickForCampaign(customers, CAMPAIGN_SIZE).map((c) => ({ key: c.customerId, cells: [showName(c.name), c.city, c.orders] }))}
          />
          <p className="mt-3 text-sm text-text-muted">The lowest totals, sent back to the tool the team works in. Names are masked unless your role needs them: the data is the same, the permission isn&apos;t.</p>
        </>
      )}
      {consumer === "AGENT" && best && (
        <div className="space-y-3 text-sm">
          <p className="p-3 rounded-xl bg-sub-bg border border-panel-border text-text-main"><strong>You ask:</strong> Which {place.toLowerCase()} has the highest total?</p>
          <pre className="p-3 rounded-xl bg-sub-bg border border-panel-border text-xs text-text-main overflow-x-auto">{`select c.city, sum(f.amount) as total
from ${config.model.fact} f
join ${config.model.customer} c on c.customer_key = f.customer_key
group by c.city
order by total desc
limit 1`}</pre>
          <p className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/50 text-text-main"><strong>It answers:</strong> {best.name}, with {rupees(best.total)}.</p>
          <p className="text-text-muted">This is a scripted example, but the answer is worked out from your data. An agent can&apos;t tell when a number looks wrong, so it needs tested tables and read-only access.</p>
        </div>
      )}
    </Panel>
  );
};
