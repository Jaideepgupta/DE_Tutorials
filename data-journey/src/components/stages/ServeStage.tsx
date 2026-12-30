"use client";

import React, { useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useJourney } from "../../context/JourneyContext";
import { getBronzeRows, revenueBy, sumBy, type Breakdown } from "../../lib/pipeline";
import { plural, rupees } from "../../lib/format";
import { ConsumersPanel } from "../ConsumersPanel";
import { ReconciliationPanel } from "../ReconciliationPanel";
import { Button, Choice, NotReady, Panel } from "../ui";

const AXIS = { stroke: "#94a3b8", tick: { fill: "#94a3b8", fontSize: 12 } };
const TOOLTIP_STYLE = { backgroundColor: "var(--theme-panel-bg)", borderColor: "var(--theme-panel-border)", borderRadius: 8, color: "var(--theme-text-main)" };
const shortRupees = (value: number) => (Math.abs(value) >= 1000 ? `₹${Math.round(value / 100) / 10}k` : `₹${value}`);

export const ServeStage = () => {
  const { journey, config, setStage } = useJourney();
  const [breakdown, setBreakdown] = useState<Exclude<Breakdown, "date">>("product");
  const [isTraced, setIsTraced] = useState(false);
  const { gold, silver, loads, orders } = journey;

  if (!gold || !silver) return <NotReady message="The dashboard has no data yet. Build the star schema first." goTo="MODEL" />;

  const total = sumBy(gold.facts, (f) => f.amount);
  const returned = gold.facts.filter((f) => f.status === "RETURNED").length;
  const kpis = [
    { label: config.tables.dashboardSales, value: rupees(total) },
    { label: "Records", value: gold.facts.length },
    { label: "Returned", value: returned },
  ];
  const lineage = [
    { stage: "MODEL", name: config.model.fact, detail: `sum(amount) over ${plural(gold.facts.length, "row")}` },
    { stage: "CLEAN", name: "Silver", detail: `${plural(silver.rows.length, "clean row")}, ${silver.duplicatesRemoved} repeats removed, ${silver.quarantined.length} quarantined` },
    { stage: "STORE", name: "Bronze", detail: `${plural(getBronzeRows(loads).length, "raw row")} in ${plural(loads.length, "file")}` },
    { stage: "CAPTURE", name: config.tables.bronzeSource, detail: plural(orders.length, "order") },
  ] as const;

  return (
    <>
      <Panel title="Dashboard" action={<Button variant="secondary" aria-expanded={isTraced} onClick={() => setIsTraced(!isTraced)}>{isTraced ? "Hide lineage" : "Where does this number come from?"}</Button>}>
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="flex flex-col-reverse bg-sub-bg border border-panel-border rounded-xl p-4">
              <dt className="text-xs text-text-muted mt-1">{kpi.label}</dt>
              <dd className="text-2xl font-bold text-text-main">{kpi.value}</dd>
            </div>
          ))}
        </dl>
        {isTraced && (
          <ol className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3" aria-label="Lineage, from the dashboard back to the source">
            {lineage.map((item, i) => (
              <li key={item.name}>
                <button type="button" onClick={() => setStage(item.stage)} className="w-full h-full text-left p-3 rounded-xl border border-blue-500/50 bg-blue-500/10 hover:border-blue-500">
                  <span className="block text-xs text-text-muted">{i === 0 ? "Comes from" : "which comes from"}</span>
                  <span className="block font-semibold text-sm text-text-main break-words">{item.name}</span>
                  <span className="block text-xs text-text-muted mt-1">{item.detail}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </Panel>
      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="By day">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueBy(gold, "date")}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" vertical={false} />
                <XAxis dataKey="name" {...AXIS} tickFormatter={(date: string) => date.slice(5)} />
                <YAxis {...AXIS} width={52} tickFormatter={shortRupees} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(value) => [rupees(Number(value)), "Net"]} />
                <Line type="linear" dataKey="total" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Broken down" action={<Choice label="Break down by" value={breakdown} onChange={setBreakdown} options={[{ value: "product", label: config.fields.product }, { value: "type", label: config.fields.type }, { value: "city", label: config.fields.city }]} />}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueBy(gold, breakdown)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b833" horizontal={false} />
                <XAxis type="number" {...AXIS} tickFormatter={shortRupees} />
                <YAxis type="category" dataKey="name" {...AXIS} width={96} />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "#94a3b822" }} formatter={(value) => [rupees(Number(value)), "Net"]} />
                <Bar dataKey="total" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
      <ReconciliationPanel />
      <ConsumersPanel />
    </>
  );
};
