import React from "react";
import { Check, Sigma } from "lucide-react";
import { money, sum, totalsBy, type Dimension } from "../../game/rules";
import type { World } from "../../game/worlds";
import { Pointer } from "../kit";
import { Bars, Columns, Donut, Trend } from "./charts";
import { DIMENSIONS, type BiProps } from "./types";

const TEAL = "#118577";
const DONUT = ["#118577", "#e0a800", "#d9534f"];

const Visual = ({ dimension, world, bills }: { dimension: Dimension; world: World; bills: BiProps["bills"] }) => {
  const rows = totalsBy(bills, dimension);
  switch (dimension) {
    case "when": return <Trend rows={rows} colour={TEAL} isFilled />;
    case "where": return <Donut rows={rows} colours={DONUT} />;
    case "who": return <Bars rows={rows} colour={TEAL} />;
    default: return <Columns key={world.id} rows={rows} colour={TEAL} />;
  }
};

/** Power BI's way of working: a formula bar for DAX, cards on a page, and tick boxes on the right. */
export const PowerBiView = ({ world, bills, charts, onAdd, target }: BiProps) => {
  const { labels } = world;
  const table = (dimension: Dimension) => `dim_${labels[dimension].toLowerCase().replace(/ /g, "_")}`;

  return (
    <div className="bg-stone-200 text-stone-800">
      <div className="bg-stone-800 text-white px-4 py-2 flex gap-5 text-xs"><span className="border-b-2 border-yellow-400 pb-0.5">Home</span><span>Insert</span><span>Modeling</span><span>View</span></div>
      <div className="bg-white border-b border-stone-300 px-4 py-2 font-mono text-xs break-words"><span className="text-stone-500">1</span> Total {labels.amount} = <span className="text-blue-700">SUM</span>(fact_{world.bills}[{labels.amount.toLowerCase()}])</div>
      <div className="grid sm:grid-cols-[1fr_11rem]">
        <div className="p-3 min-h-80 min-w-0 order-last sm:order-none">
          <div className="grid md:grid-cols-2 gap-2.5">
            <div className="bg-white rounded shadow-sm p-3 grid content-center text-center">
              <p className="text-3xl font-semibold">{money(sum(bills))}</p><p className="text-xs text-stone-600">Total {labels.amount}</p>
            </div>
            <div className="bg-white rounded shadow-sm p-3 grid content-center text-center">
              <p className="text-3xl font-semibold">{bills.length}</p><p className="text-xs text-stone-600">Count of {world.bills}</p>
            </div>
            {charts.map((dimension) => (
              <div key={dimension} className="bg-white rounded shadow-sm p-3">
                <h3 className="text-sm font-semibold mb-2">Total {labels.amount} by {labels[dimension]}</h3>
                <Visual dimension={dimension} world={world} bills={bills} />
              </div>
            ))}
          </div>
          {charts.length === 0 && <p className="mt-2.5 bg-white rounded text-center text-sm text-stone-600 py-14">Tick a field to build a visual</p>}
        </div>
        <div className="bg-white border-l border-stone-300 p-3">
          <p className="text-sm font-semibold">Data</p>
          <p className="flex items-center gap-2 text-sm mt-2 font-medium">fact_{world.bills}</p>
          <p className="flex items-center gap-2 text-sm py-1 pl-3"><Sigma size={14} aria-hidden="true" />Total {labels.amount}</p>
          <ul className="grid grid-cols-2 sm:grid-cols-1 gap-x-2">
            {DIMENSIONS.map((dimension) => {
              const isUsed = charts.includes(dimension);
              return (
                <li key={dimension} className="mt-1.5">
                  <p className="text-sm font-medium">{table(dimension)}</p>
                  <button type="button" role="checkbox" aria-checked={isUsed} disabled={isUsed} onClick={() => onAdd(dimension)} className="relative w-full flex items-center gap-2 pl-3 py-1 text-sm text-left rounded enabled:hover:bg-yellow-100">
                    <Pointer show={dimension === target} />
                    <span className={`grid place-items-center size-4 rounded-sm border ${isUsed ? "bg-yellow-400 border-yellow-500" : "border-stone-500"}`}>{isUsed && <Check size={12} strokeWidth={3} aria-hidden="true" />}</span>{labels[dimension]}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="bg-white border-t border-stone-300 text-xs flex"><span className="px-4 py-1.5 border-b-2 border-yellow-500 font-semibold">Page 1</span></div>
    </div>
  );
};
