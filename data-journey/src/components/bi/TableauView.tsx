import React from "react";
import { CalendarDays, Hash, Type } from "lucide-react";
import { money, sum, totalsBy } from "../../game/rules";
import { Pointer } from "../kit";
import { Bars, Trend } from "./charts";
import { DIMENSIONS, type BiProps } from "./types";

const BLUE = "#4a7ba6";
const Pill = ({ isMeasure = false, children }: { isMeasure?: boolean; children: React.ReactNode }) => (
  <span className={`rounded-full px-3 py-0.5 text-xs text-white whitespace-nowrap ${isMeasure ? "bg-emerald-700" : "bg-sky-700"}`}>{children}</span>
);

/** Tableau's way of working: fields on the left, blue and green pills on shelves, sheets along the bottom. */
export const TableauView = ({ world, bills, charts, onAdd, target }: BiProps) => {
  const { labels } = world;
  const last = charts.at(-1);
  const isTime = last === "when";
  const measure = <Pill isMeasure>SUM({labels.amount})</Pill>;
  const field = last && <Pill>{isTime ? `MONTH(${labels.when})` : labels[last]}</Pill>;

  return (
    <div className="bg-white text-slate-800">
      <div className="grid sm:grid-cols-[10.5rem_1fr]">
        <div className="bg-slate-100 border-b sm:border-b-0 sm:border-r border-slate-300 p-3">
          <p className="text-xs font-semibold border-b-2 border-sky-700 inline-block pb-0.5">Data</p>
          <p className="text-xs text-slate-600 mt-2">Tables: dimensions</p>
          <ul className="grid grid-cols-2 sm:grid-cols-1 gap-1 mt-1">
            {DIMENSIONS.map((dimension) => {
              const Icon = dimension === "when" ? CalendarDays : Type;
              const isUsed = charts.includes(dimension);
              return (
                <li key={dimension}>
                  <button type="button" disabled={isUsed} onClick={() => onAdd(dimension)} className={`relative w-full flex items-center gap-2 rounded px-2 py-1.5 text-sm text-left border ${isUsed ? "border-transparent text-slate-500" : "bg-white border-slate-300 hover:bg-sky-100"}`}>
                    <Pointer show={dimension === target} /><Icon size={14} className="text-sky-700 shrink-0" aria-hidden="true" />{labels[dimension]}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-slate-600 mt-3">Tables: measures</p>
          <p className="flex items-center gap-2 px-2 py-1.5 text-sm"><Hash size={14} className="text-emerald-700" aria-hidden="true" />{labels.amount}</p>
        </div>
        <div className="min-w-0">
          {[{ name: "Columns", pill: isTime ? field : last && measure }, { name: "Rows", pill: isTime ? measure : field }].map(({ name, pill }) => (
            <div key={name} className="flex items-center gap-3 border-b border-slate-300 px-3 h-9 text-xs"><span className="w-14 text-slate-600">{name}</span>{pill}</div>
          ))}
          <div className="p-4 min-h-72">
            <p className="text-lg">{world.name} overview</p>
            <p className="text-sm text-slate-600">Total {labels.amount.toLowerCase()} <strong className="text-slate-900">{money(sum(bills))}</strong> from {bills.length} {world.bills}</p>
            {charts.length === 0 && <p className="mt-6 border border-dashed border-slate-400 text-slate-600 text-center py-14 text-sm">Tap a blue field to drop it here</p>}
            <div className="grid md:grid-cols-2 gap-px bg-slate-300 mt-4">
              {charts.map((dimension) => (
                <div key={dimension} className="bg-white p-3 last:odd:md:col-span-2">
                  <h3 className="text-sm mb-2">{labels.amount} by {labels[dimension].toLowerCase()}</h3>
                  {dimension === "when" ? <Trend rows={totalsBy(bills, dimension)} colour={BLUE} /> : <Bars rows={totalsBy(bills, dimension)} colour={BLUE} />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="bg-slate-100 border-t border-slate-300 flex text-xs overflow-x-auto">
        {charts.map((dimension, i) => <span key={dimension} className="px-3 py-1.5 border-r border-slate-300">Sheet {i + 1}</span>)}
        <span className="px-3 py-1.5 bg-white border-t-2 border-sky-700 -mt-px font-semibold">Dashboard 1</span>
      </div>
    </div>
  );
};
