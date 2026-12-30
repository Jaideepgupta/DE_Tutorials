"use client";

import React, { useState } from "react";
import { Download, Route } from "lucide-react";
import { getToday, money, sum, toCsv, type Dimension } from "../../game/rules";
import { Lineage } from "../bi/Lineage";
import { PowerBiView } from "../bi/PowerBiView";
import { TableauView } from "../bi/TableauView";
import { DIMENSIONS } from "../bi/types";
import { Action, Pointer, type LevelProps } from "../kit";

const CHARTS_NEEDED = 3;
const TOOLS = {
  Tableau: { View: TableauView, about: "Pills on shelves" },
  "Power BI": { View: PowerBiView, about: "Tick boxes and DAX" },
} as const;
type Tool = keyof typeof TOOLS;

export const DashboardLevel = ({ world, say, win, isPointing }: LevelProps) => {
  const [tool, setTool] = useState<Tool>("Tableau");
  const [charts, setCharts] = useState<Dimension[]>([]);
  const [isTraced, setIsTraced] = useState(false);
  const bills = getToday(world);
  const { View } = TOOLS[tool];
  const canTrace = charts.length >= CHARTS_NEEDED;

  const switchTo = (name: Tool) => {
    setTool(name);
    if (name !== tool) say(`Same Gold star, different tool. The total is still ${money(sum(bills))}.`, "good");
  };

  const add = (dimension: Dimension) => {
    const next = [...charts, dimension];
    setCharts(next);
    if (next.length < CHARTS_NEEDED) say(`Nice chart! Add ${CHARTS_NEEDED - next.length} more.`, "good");
    else if (!isTraced) say("Your boss asks: where did this number come from?");
  };

  const trace = () => {
    setIsTraced(true);
    win();
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([toCsv(world)], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${world.id}-gold.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="BI tool" className="flex gap-1 bg-sub border border-edge rounded-xl p-1">
          {(Object.keys(TOOLS) as Tool[]).map((name) => (
            <button key={name} type="button" aria-pressed={name === tool} onClick={() => switchTo(name)} className={`rounded-lg px-4 py-1.5 text-left ${name === tool ? "bg-play text-white" : "hover:bg-panel"}`}>
              <span className="block font-semibold leading-tight">{name}</span><span className={`block text-xs ${name === tool ? "text-blue-100" : "text-muted"}`}>{TOOLS[name].about}</span>
            </button>
          ))}
        </div>
        <p className="text-muted flex-1 min-w-48">{canTrace ? "Both tools read the same Gold star." : `Tap fields to add ${CHARTS_NEEDED} charts. Switch tools any time.`}</p>
        {canTrace && !isTraced && <Action onClick={trace} className="relative flex items-center gap-2"><Pointer show={isPointing} /><Route size={18} aria-hidden="true" />Trace this number</Action>}
      </div>
      {isTraced && <Lineage world={world} bills={bills} />}
      <section aria-label={`A pretend ${tool}`} className="rounded-2xl border border-edge overflow-hidden shadow-xl">
        <p className="bg-sub text-muted text-xs text-center py-1.5">A pretend {tool}, simplified for the game</p>
        <View world={world} bills={bills} charts={charts} onAdd={add} target={isPointing && !canTrace ? DIMENSIONS.find((dimension) => !charts.includes(dimension)) : undefined} />
      </section>
      {isTraced && (
        <div className="flex flex-wrap items-center gap-3">
          <Action look="plain" onClick={download} className="flex items-center gap-2"><Download size={18} aria-hidden="true" />Download the data</Action>
          <p className="text-muted flex-1 min-w-52">Open this file in the real Tableau or Power BI and build it for yourself.</p>
        </div>
      )}
    </div>
  );
};
