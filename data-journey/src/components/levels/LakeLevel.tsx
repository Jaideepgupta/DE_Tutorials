"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { FileJson, FileSpreadsheet, FileText, Table2, Warehouse, Waves } from "lucide-react";
import { Pointer, type LevelProps } from "../kit";

export const LakeLevel = ({ world, say, win, isPointing }: LevelProps) => {
  const [isInLake, setIsInLake] = useState(false);
  const files = [
    { name: `${world.bills}_export.csv`, kind: "A table", Icon: Table2, colour: "text-good" },
    { name: "targets.xlsx", kind: "A spreadsheet", Icon: FileSpreadsheet, colour: "text-good" },
    { name: "app_events.json", kind: "App messages", Icon: FileJson, colour: "text-amber-500" },
    { name: "system_errors.log", kind: "Plain text", Icon: FileText, colour: "text-muted" },
  ];

  const dive = () => {
    setIsInLake(true);
    win();
  };

  const cards = files.map(({ name, kind, Icon, colour }, i) => (
    <motion.li key={name} layoutId={name} transition={{ type: "spring", bounce: 0.35, delay: i * 0.1 }} className="bg-panel text-main border border-edge rounded-xl p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 min-w-0">
      <Icon size={28} className={`shrink-0 ${colour}`} aria-hidden="true" />
      <span className="min-w-0"><span className="block font-semibold text-xs sm:text-sm break-words">{name}</span><span className="block text-sm text-muted">{kind}</span></span>
    </motion.li>
  ));
  const grid = "grid grid-cols-2 gap-3";

  return (
    <div className="space-y-5">
      {!isInLake && <ul className={`${grid} lg:grid-cols-4`}>{cards}</ul>}
      <div className={isInLake ? "" : "grid sm:grid-cols-2 gap-4"}>
        {!isInLake && (
          <button type="button" onClick={() => say(`The warehouse wants neat tables. "app_events.json" and "system_errors.log" don't fit on its shelves yet.`, "oops")} className="rounded-2xl border border-edge bg-panel p-5 text-center hover:border-link">
            <Warehouse size={44} className="mx-auto text-muted" aria-hidden="true" />
            <span className="block mt-2 text-xl font-bold">Data warehouse</span>
            <span className="block text-muted">Neat tables on planned shelves</span>
          </button>
        )}
        <button type="button" disabled={isInLake} onClick={dive} className="relative w-full rounded-2xl border border-sky-500 bg-gradient-to-b from-sky-600 to-blue-800 text-white p-5 text-center enabled:hover:brightness-110">
          <Pointer show={isPointing} />
          <Waves size={44} className="mx-auto" aria-hidden="true" />
          <span className="block mt-2 text-xl font-bold">Data lake</span>
          <span className="block text-sky-100">Any file, any shape</span>
          {isInLake && <ul className={`${grid} mt-5 text-left`}>{cards}</ul>}
        </button>
      </div>
    </div>
  );
};
