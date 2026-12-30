"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getBronze, money, type BronzeRow, type Problem } from "../../game/rules";
import { Block, Medals, type LevelProps } from "../kit";

const FIXES: Record<Problem, string> = {
  copy: "A copy! We only need one, so it's gone.",
  spelling: "Fixed! Now the name is written properly.",
  missing: "No amount! We never guess, so it waits on the side until someone checks.",
};

export const CleanLevel = ({ world, say, win }: LevelProps) => {
  const [fixed, setFixed] = useState<Problem[]>([]);
  const rows = getBronze(world);
  const problems = rows.filter((row) => row.problem).length;
  const isClean = fixed.length === problems;
  const isFixed = (problem: Problem | null) => problem !== null && fixed.includes(problem);
  const onShelf = rows.filter((row) => !(isFixed(row.problem) && row.problem !== "spelling"));
  const waiting = rows.find((row) => row.problem === "missing" && isFixed("missing"));

  const check = ({ problem }: BronzeRow) => {
    if (problem === null || isFixed(problem)) {
      say("That one is fine. Look for a copy, a strange name or an empty amount.", "oops");
      return;
    }
    const next = [...fixed, problem];
    setFixed(next);
    say(`${FIXES[problem]} ${next.length} of ${problems} found.`, "good");
    if (next.length === problems) win();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Medals reached={isClean ? "Silver" : "Bronze"} />
      <div className={`rounded-3xl border-4 border-ink p-3 sm:p-4 transition-colors duration-700 ${isClean ? "bg-silver" : "bg-bronze"}`}>
        <ul className="space-y-1.5">
          <AnimatePresence initial={false}>
            {onShelf.map((row) => (
              <motion.li key={row.key} layout exit={{ opacity: 0, x: 120, rotate: 8 }} transition={{ duration: 0.35 }}>
                <button type="button" disabled={isClean} onClick={() => check(row)} className="w-full grid grid-cols-[2rem_1fr_1fr_auto] items-center gap-2 bg-white rounded-xl px-2.5 py-1 font-bold text-left border-b-4 border-black/20 enabled:hover:bg-sky">
                  <span className="text-soft" aria-label={`Number ${row.id}`}>#{row.id}</span>
                  <span className="flex items-center gap-2 min-w-0"><Block piece="who" size={28} />{isFixed(row.problem) ? row.cleanWho : row.who}</span>
                  <span className="flex items-center gap-2 min-w-0"><span className="hidden sm:contents"><Block piece="what" size={28} /></span><span>{row.what}</span></span>
                  <span className={`text-right min-w-20 ${row.amount === null ? "text-crm" : ""}`}>{row.amount === null ? "???" : money(row.amount)}</span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
      {waiting && (
        <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border-4 border-dashed border-crm bg-crm-pale px-4 py-2 font-bold flex items-center gap-2">
          <Block piece="who" size={28} />{waiting.who}, {waiting.what}: waiting for an amount
        </motion.p>
      )}
    </div>
  );
};
