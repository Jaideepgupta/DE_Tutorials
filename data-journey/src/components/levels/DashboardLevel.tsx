"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, Download, Plug } from "lucide-react";
import { getToday, money, sum, toCsv, totalsBy, type Dimension } from "../../game/rules";
import { Block, Action, Pointer, type LevelProps } from "../kit";

const TOOLS = ["Tableau", "Power BI"];
const DIMENSIONS: Dimension[] = ["what", "when", "who", "where"];
const CHARTS_TO_WIN = 3;
type Rows = { name: string; total: number }[];

const Bars = ({ rows }: { rows: Rows }) => {
  const biggest = Math.max(...rows.map((row) => row.total));
  return (
    <ul className="space-y-1.5">
      {rows.map((row) => (
        <li key={row.name} className="grid grid-cols-[6rem_1fr] items-center gap-2 text-sm font-semibold">
          <span className="truncate">{row.name}</span>
          <span className="flex items-center gap-1.5">
            <motion.span initial={{ width: 0 }} animate={{ width: `${(58 * row.total) / biggest}%` }} transition={{ duration: 0.6 }} className="h-5 rounded-r-md bg-play shrink-0" />
            <span className="whitespace-nowrap text-xs">{money(row.total)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
};

const LineChart = ({ rows }: { rows: Rows }) => {
  const biggest = Math.max(...rows.map((row) => row.total));
  const points = rows.map((row, i) => ({ ...row, x: 12 + (i * 176) / Math.max(1, rows.length - 1), y: 74 - (58 * row.total) / biggest }));
  return (
    <svg viewBox="0 0 200 98" className="w-full" role="img" aria-label={rows.map((row) => `${row.name} ${money(row.total)}`).join(", ")}>
      <line x1="6" x2="194" y1="78" y2="78" stroke="var(--edge)" strokeWidth="2" />
      <motion.polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
      {points.map((p) => (
        <g key={p.name}>
          <circle cx={p.x} cy={p.y} r="5" fill="var(--panel)" stroke="var(--link)" strokeWidth="3" />
          <text x={p.x} y="93" textAnchor="middle" fontSize="10" fontWeight="700" fill="currentColor">{p.name}</text>
        </g>
      ))}
    </svg>
  );
};

export const DashboardLevel = ({ world, say, win, isPointing }: LevelProps) => {
  const [tool, setTool] = useState<string | null>(null);
  const [charts, setCharts] = useState<Dimension[]>([]);
  const bills = getToday(world);

  const connect = (name: string) => {
    setTool(name);
    say(`${name} is plugged into your star. Tap a piece to turn it into a chart.`, "good");
  };

  const add = (dimension: Dimension) => {
    const next = [...charts, dimension];
    setCharts(next);
    if (next.length >= CHARTS_TO_WIN) win();
    else say(`Nice chart! Add ${CHARTS_TO_WIN - next.length} more.`, "good");
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([toCsv(world)], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${world.id}-gold.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!tool) {
    return (
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <p className="text-lg font-medium">Your star is ready. Pick a tool and plug it in.</p>
        <svg viewBox="-6 -6 112 112" className="w-36 mx-auto" aria-hidden="true"><path d="M50 -6 66 34 106 50 66 66 50 106 34 66 -6 50 34 34z" fill="#fbbf24" strokeLinejoin="round" /></svg>
        <div className="grid sm:grid-cols-2 gap-4">
          {TOOLS.map((name, i) => (
            <Action key={name} look="plain" onClick={() => connect(name)} className="relative py-6! text-xl! flex items-center justify-center gap-3"><Pointer show={isPointing && i === 0} /><Plug aria-hidden="true" />{name}</Action>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-[11.5rem_1fr] gap-5">
      <div>
        <p className="font-semibold mb-2">Show {world.labels.amount.toLowerCase()} by</p>
        <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5">
          {DIMENSIONS.map((dimension) => {
            const isUsed = charts.includes(dimension);
            return (
              <button key={dimension} type="button" disabled={isUsed} onClick={() => add(dimension)} className={`relative flex items-center gap-2 rounded-2xl border px-2.5 py-1.5 font-semibold text-lg text-left transition ${isUsed ? "border-edge bg-sub/50 text-muted" : "border-edge bg-panel hover:-translate-y-0.5"}`}>
                <Pointer show={isPointing && dimension === DIMENSIONS.find((d) => !charts.includes(d))} />
                <Block piece={dimension} size={34} />{world.labels[dimension]}{isUsed && <Check size={20} className="ml-auto" aria-label="added" />}
              </button>
            );
          })}
        </div>
      </div>
      <section aria-label="Your dashboard" className="bg-panel rounded-2xl border border-edge overflow-hidden min-h-80">
        <div className="bg-sub border-b border-edge px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-xl">{world.name} dashboard</h2>
          <span className="font-medium">a pretend {tool}</span>
        </div>
        <div className="p-4 space-y-4">
          <p className=""><span className="font-bold text-4xl">{money(sum(bills))}</span> <span className="font-medium text-muted text-lg">from {bills.length} {world.bills}</span></p>
          {charts.length === 0 && <p className="text-muted font-medium text-center py-12 border-2 border-dashed border-edge rounded-2xl">Your charts will appear here.</p>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-x-6 gap-y-4">
            {charts.map((dimension) => (
              <div key={dimension}>
                <h3 className="font-semibold text-lg mb-1">By {world.labels[dimension].toLowerCase()}</h3>
                {dimension === "when" ? <LineChart rows={totalsBy(bills, dimension)} /> : <Bars rows={totalsBy(bills, dimension)} />}
              </div>
            ))}
          </div>
          {charts.length >= CHARTS_TO_WIN && (
            <div className="border-t border-edge pt-4 flex flex-wrap items-center gap-3">
              <Action look="plain" onClick={download} className="flex items-center gap-2"><Download size={20} aria-hidden="true" />Download the data</Action>
              <p className="font-medium text-muted flex-1 min-w-52">Open this file in the real Tableau or Power BI and build it for yourself.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
