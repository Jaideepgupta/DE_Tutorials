"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { Piece } from "../../game/worlds";
import { Block, Medals, type LevelProps } from "../kit";

/** Centre of each slot, as a percentage of the board. */
const SLOTS: Record<Piece, { question: string; x: number; y: number }> = {
  amount: { question: "How much?", x: 50, y: 50 },
  who: { question: "Who?", x: 50, y: 13 },
  what: { question: "What?", x: 86, y: 50 },
  when: { question: "When?", x: 50, y: 87 },
  where: { question: "Where?", x: 14, y: 50 },
};
const ORDER: Piece[] = ["amount", "who", "what", "where", "when"];

export const StarLevel = ({ world, say, win }: LevelProps) => {
  const [placed, setPlaced] = useState<Piece[]>([]);
  const current = ORDER.at(placed.length);
  const isDone = current === undefined;

  const place = (slot: Piece) => {
    if (!current) return;
    const label = world.labels[current];
    if (slot !== current) {
      say(`Does "${label}" answer "${SLOTS[slot].question}" Try another spot.`, "oops");
      return;
    }
    const next = [...placed, slot];
    setPlaced(next);
    if (next.length === ORDER.length) win();
    else say(slot === "amount" ? "The number goes in the middle. Now the pieces around it." : `Click! ${label} tells us ${SLOTS[slot].question.toLowerCase().replace("?", "")}.`, "good");
  };

  return (
    <div className="space-y-3">
      <Medals reached={isDone ? "Gold" : "Silver"} />
      <div className="min-h-14 flex items-center justify-center gap-3">
        {current && (
          <>
            <span className="font-bold text-soft">Your piece:</span>
            <motion.span key={current} layoutId={`piece-${current}`} className="flex items-center gap-2 bg-white border-4 border-ink rounded-2xl px-3 py-1.5 font-display font-bold text-xl">
              <Block piece={current} />{world.labels[current]}
            </motion.span>
          </>
        )}
      </div>
      <div className="relative mx-auto w-full max-w-[min(24rem,45dvh)] min-w-[18rem] aspect-square mt-4">
        <svg viewBox="0 0 100 100" className="absolute inset-0 overflow-visible" aria-hidden="true">
          <motion.path d="M50 -6 66 34 106 50 66 66 50 106 34 66 -6 50 34 34z" stroke="#1c2452" strokeWidth="1.2" strokeLinejoin="round" animate={{ fill: isDone ? "#ffc42e" : "#eef6ff", scale: isDone ? [1, 1.08, 1] : 1 }} transition={{ duration: 0.6 }} />
          {placed.filter((piece) => piece !== "amount").map((piece) => (
            <motion.line key={piece} x1="50" y1="50" x2={SLOTS[piece].x} y2={SLOTS[piece].y} stroke="#1c2452" strokeWidth="1.6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
          ))}
        </svg>
        {ORDER.map((slot) => {
          const { question, x, y } = SLOTS[slot];
          const isFilled = placed.includes(slot);
          return (
            <button key={slot} type="button" disabled={isFilled || isDone} onClick={() => place(slot)} style={{ left: `${x}%`, top: `${y}%` }} className={`absolute -translate-x-1/2 -translate-y-1/2 w-24 h-20 rounded-2xl grid place-items-center font-display font-bold leading-tight ${isFilled ? "" : "border-4 border-dashed border-play bg-white text-play hover:bg-sky"}`}>
              {isFilled ? (
                <motion.span layoutId={`piece-${slot}`} className="w-full h-full grid place-items-center content-center gap-1 bg-white border-4 border-ink rounded-2xl">
                  <Block piece={slot} size={30} />{world.labels[slot]}
                </motion.span>
              ) : question}
            </button>
          );
        })}
      </div>
    </div>
  );
};
