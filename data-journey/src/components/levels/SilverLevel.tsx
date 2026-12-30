"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { getBronze, type BronzeRow, type Problem } from "../../game/rules";
import { BillRow } from "../BillRow";
import { Medals, Pointer, type LevelProps } from "../kit";

const RULES: Record<Problem, { rule: string; fix: string }> = {
  copy: { rule: "No copies", fix: "A copy! The same number came twice, so one goes." },
  spelling: { rule: "Tidy names", fix: "Fixed! Now the name is written properly." },
  date: { rule: "Dates match", fix: "Fixed! Now every date is written the same way." },
  missing: { rule: "Nothing empty", fix: "No amount! We never guess, so it waits until someone checks." },
};
const PROBLEMS = Object.keys(RULES) as Problem[];

export const SilverLevel = ({ world, say, win, isPointing }: LevelProps) => {
  const [fixed, setFixed] = useState<Problem[]>([]);
  const rows = getBronze(world);
  const isClean = fixed.length === PROBLEMS.length;
  const isFixed = (problem: Problem | null) => problem !== null && fixed.includes(problem);
  const isGone = (row: BronzeRow) => isFixed(row.problem) && (row.problem === "copy" || row.problem === "missing");
  const onShelf = rows.filter((row) => !isGone(row));
  const waiting = rows.find((row) => row.problem === "missing" && isFixed("missing"));
  const target = rows.find((row) => row.problem && !isFixed(row.problem));

  const check = ({ problem }: BronzeRow) => {
    if (problem === null || isFixed(problem)) {
      say("That one is fine. Look for a copy, a strange name, a strange date or an empty amount.", "oops");
      return;
    }
    const next = [...fixed, problem];
    setFixed(next);
    if (next.length === PROBLEMS.length) win();
    else say(`${RULES[problem].fix} ${PROBLEMS.length - next.length} to go.`, "good");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      <Medals reached={isClean ? "Silver" : "Bronze"} />
      <ul className="grid grid-cols-2 sm:grid-cols-4 gap-2" aria-label="Cleaning rules">
        {PROBLEMS.map((problem) => (
          <li key={problem} className={`flex items-center justify-center gap-1.5 rounded-xl border px-2 py-0.5 font-semibold transition-colors ${isFixed(problem) ? "bg-good/15 border-good text-good" : "bg-sub/50 border-dashed border-edge text-muted"}`}>
            {isFixed(problem) && <Check size={18} strokeWidth={3.5} aria-label="done" />}{RULES[problem].rule}
          </li>
        ))}
      </ul>
      {isClean && (
        <p className="text-center font-semibold text-lg">
          Did we lose anything? {rows.length} came in = {onShelf.length} clean + 1 copy + 1 waiting. All there!
        </p>
      )}
      <div className={`rounded-2xl border-2 bg-panel p-3 sm:p-4 transition-colors duration-700 ${isClean ? "border-silver" : "border-bronze"}`}>
        <ul className="space-y-1.5">
          <AnimatePresence initial={false}>
            {onShelf.map((row) => (
              <motion.li key={row.key} layout exit={{ opacity: 0, x: 120, rotate: 8 }} transition={{ duration: 0.35 }}>
                <button type="button" disabled={isClean} onClick={() => check(row)} className="relative w-full bg-sub rounded-lg px-2.5 py-1 border border-edge enabled:hover:border-link">
                  <Pointer show={isPointing && row === target} />
                  <BillRow row={row} isFixed={isFixed(row.problem)} />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
      {waiting && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border-2 border-dashed border-bad bg-bad/10 px-3 py-1.5">
          <p className="font-semibold text-sm">Waiting for someone to check</p>
          <BillRow row={waiting} />
        </motion.div>
      )}
    </div>
  );
};
