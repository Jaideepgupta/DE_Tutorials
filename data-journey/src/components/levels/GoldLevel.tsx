"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { Piece } from "../../game/worlds";
import { getSilver, money, totalsBy, type Dimension } from "../../game/rules";
import { Block, Medals, Pointer, type LevelProps } from "../kit";

/** Centre of each slot, as a percentage of the board. */
const SLOTS: Record<Piece, { question: string; x: number; y: number }> = {
  amount: { question: "How much?", x: 50, y: 50 },
  who: { question: "Who?", x: 50, y: 13 },
  what: { question: "What?", x: 86, y: 50 },
  when: { question: "When?", x: 50, y: 87 },
  where: { question: "Where?", x: 14, y: 50 },
};
const ORDER: Piece[] = ["amount", "who", "what", "where", "when"];

export const GoldLevel = ({ world, say, win, isPointing }: LevelProps) => {
  const { labels } = world;
  const [placed, setPlaced] = useState<Piece[]>([]);
  const [answers, setAnswers] = useState<Dimension[]>([]);
  const current = ORDER.at(placed.length);
  const isBuilt = current === undefined;

  const questions: { text: string; needs: Dimension }[] = [
    { text: `Which ${labels.what.toLowerCase()} earned the most?`, needs: "what" },
    { text: "Which month was the best?", needs: "when" },
  ];
  const asking = isBuilt ? questions.at(answers.length) : undefined;
  const lit = answers.at(-1);
  const target = current ?? asking?.needs;

  const place = (slot: Piece, piece: Piece) => {
    if (slot !== piece) {
      say(`Does "${labels[piece]}" answer "${SLOTS[slot].question}" Try another spot.`, "oops");
      return;
    }
    const next = [...placed, slot];
    setPlaced(next);
    if (next.length === ORDER.length) say("It's a star! Now ask it something. Tap the point that knows the answer.", "good");
    else say(slot === "amount" ? "The number goes in the middle. Now the pieces around it." : `Click! ${labels[piece]} tells us ${SLOTS[slot].question.toLowerCase().replace("?", "")}.`, "good");
  };

  const answer = (slot: Piece, needs: Dimension) => {
    if (slot !== needs) {
      say(slot === "amount" ? "The middle has the numbers. Which point tells us what they are about?" : `"${labels[slot]}" can't tell us that. Try another point.`, "oops");
      return;
    }
    const next = [...answers, needs];
    setAnswers(next);
    const best = [...totalsBy(getSilver(world), needs)].sort((a, b) => b.total - a.total)[0];
    if (next.length === questions.length) win();
    else say(`${best.name}, with ${money(best.total)}. One more question!`, "good");
  };

  const tap = (slot: Piece) => {
    if (current) place(slot, current);
    else if (asking) answer(slot, asking.needs);
  };

  return (
    <div className="space-y-3">
      <Medals reached={isBuilt ? "Gold" : "Silver"} />
      <div className="min-h-14 flex items-center justify-center gap-3 text-center">
        {current && (
          <>
            <span className="font-semibold text-muted">Where does this go?</span>
            <motion.span key={current} layoutId={`piece-${current}`} className="flex items-center gap-2 bg-panel border border-edge rounded-2xl px-3 py-1.5 font-semibold text-xl">
              <Block piece={current} />{labels[current]}
            </motion.span>
          </>
        )}
        {asking && <p className="bg-panel border border-edge rounded-2xl px-4 py-2 font-semibold text-xl">{asking.text}</p>}
      </div>
      <div className="flex flex-col md:flex-row items-center justify-center gap-6 lg:gap-16">
        <div className="relative w-full max-w-[min(24rem,37dvh)] min-w-[17rem] aspect-square mt-4">
          <svg viewBox="0 0 100 100" className="absolute inset-0 overflow-visible" aria-hidden="true">
            <motion.path d="M50 -6 66 34 106 50 66 66 50 106 34 66 -6 50 34 34z" stroke="#64748b" strokeWidth="1.2" strokeLinejoin="round" animate={{ fill: isBuilt ? "#fbbf24" : "#64748b33", scale: isBuilt ? [1, 1.08, 1] : 1 }} transition={{ duration: 0.6 }} />
            {placed.filter((piece) => piece !== "amount").map((piece) => (
              <motion.line key={piece} x1="50" y1="50" x2={SLOTS[piece].x} y2={SLOTS[piece].y} stroke={piece === lit ? "#3b82f6" : "#64748b"} strokeWidth={piece === lit ? 4 : 1.6} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} />
            ))}
          </svg>
          {ORDER.map((slot) => {
            const { question, x, y } = SLOTS[slot];
            const isFilled = placed.includes(slot);
            const isLit = slot === lit || (slot === "amount" && lit !== undefined);
            return (
              <button key={slot} type="button" disabled={isBuilt ? !asking : isFilled} onClick={() => tap(slot)} style={{ left: `${x}%`, top: `${y}%` }} className={`absolute -translate-x-1/2 -translate-y-1/2 w-24 h-20 rounded-2xl grid place-items-center font-semibold leading-tight ${isFilled ? "" : "border-2 border-dashed border-link bg-panel text-link hover:bg-sub"}`}>
                <Pointer show={isPointing && slot === target} />
                {isFilled ? (
                  <motion.span layoutId={`piece-${slot}`} className={`w-full h-full grid place-items-center content-center gap-1 bg-panel border rounded-2xl ${isLit ? "border-play" : "border-edge"}`}>
                    <Block piece={slot} size={30} />{labels[slot]}
                  </motion.span>
                ) : question}
              </button>
            );
          })}
        </div>
        {lit && (
          <motion.div key={lit} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="bg-panel rounded-2xl border border-play p-4 w-full max-w-64 lg:max-w-md">
            <h2 className="font-semibold text-lg leading-tight mb-2">{labels.amount} by {labels[lit].toLowerCase()}</h2>
            <ul className="space-y-2">
              {totalsBy(getSilver(world), lit).map((row, _, all) => {
                const biggest = Math.max(...all.map((item) => item.total));
                return (
                  <li key={row.name} className="font-semibold">
                    <span className="flex justify-between"><span>{row.name}</span><span>{money(row.total)}</span></span>
                    <span className="block h-4 rounded-md bg-sub"><motion.span initial={{ width: 0 }} animate={{ width: `${(100 * row.total) / biggest}%` }} className={`block h-full rounded-md ${row.total === biggest ? "bg-gold" : "bg-play"}`} /></span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-sm text-muted">{getSilver(world).length} rows rolled up into {totalsBy(getSilver(world), lit).length}</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};
