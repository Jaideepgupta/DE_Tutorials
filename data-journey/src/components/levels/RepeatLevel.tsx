"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Combine, Plus } from "lucide-react";
import { deliver, getToday, money, sum, type Machine } from "../../game/rules";
import { Action, Pointer, type LevelProps } from "../kit";

const PRESSES_NEEDED = 2;

const MACHINES = {
  add: { name: "Adder", about: "Puts every box on the shelf", Icon: Plus },
  match: { name: "Matcher", about: "Same number? Swaps the old box for the new one", Icon: Combine },
} as const;
const IDS = Object.keys(MACHINES) as Machine[];

export const RepeatLevel = ({ world, say, win, isPointing }: LevelProps) => {
  const [presses, setPresses] = useState<Record<Machine, number>>({ add: 0, match: 0 });
  const [isSolved, setIsSolved] = useState(false);
  const bills = getToday(world);
  const isReady = IDS.every((id) => presses[id] >= PRESSES_NEEDED);
  const next = IDS.find((id) => presses[id] < PRESSES_NEEDED);

  const press = (id: Machine) => {
    const count = presses[id] + 1;
    setPresses({ ...presses, [id]: count });
    if (count < PRESSES_NEEDED) say("Delivered. Now the truck breaks down and brings the same boxes again. Press once more.");
    else if (id === "add") say(`Uh-oh. The same ${world.bills} were counted twice, so the total is wrong.`, "oops");
    else say("The same boxes came again, and nothing changed.", "good");
  };

  const pick = (id: Machine) => {
    if (id === "add") {
      say("Look at its total. Did it stay the same after the second press?", "oops");
      return;
    }
    setIsSolved(true);
    win();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <p className="text-center text-lg font-medium text-balance">{isReady ? <>Which machine is <strong>safe to press twice</strong>?</> : <>Both machines get the same {bills.length} boxes. Press each one <strong>twice</strong>.</>}</p>
      <div className="grid grid-cols-2 gap-3 sm:gap-6">
        {IDS.map((id) => {
          const { name, about, Icon } = MACHINES[id];
          const shelf = deliver(bills, presses[id], id);
          const isWrong = shelf.length > bills.length;
          return (
            <section key={id} aria-label={name} className={`bg-panel rounded-2xl border p-3 sm:p-4 text-center flex flex-col gap-3 ${isSolved && id === "match" ? "border-gold" : "border-edge"}`}>
              <div>
                <Icon size={32} strokeWidth={3} className="mx-auto" aria-hidden="true" />
                <h2 className="font-bold text-2xl leading-tight">{name}</h2>
                <p className="font-medium text-muted leading-snug min-h-11">{about}</p>
              </div>
              <ul className="grid grid-cols-6 gap-1 content-end min-h-16 sm:min-h-20 bg-sub rounded-xl p-2" aria-label={`${shelf.length} boxes`}>
                {shelf.map((bill, i) => (
                  <motion.li key={`${i}-${id === "match" ? presses.match : ""}`} initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: (i % bills.length) * 0.05 }} className={`h-6 sm:h-7 rounded-md text-white text-xs sm:text-sm font-semibold grid place-items-center ${i >= bills.length ? "bg-red-600" : "bg-erp"}`}>{bill.id}</motion.li>
                ))}
              </ul>
              <p className={`font-bold text-2xl leading-none ${isWrong ? "text-bad" : ""}`}>{money(sum(shelf))}<span className="block font-medium text-sm text-muted mt-1">{shelf.length} {world.bills}</span></p>
              {isReady ? (
                <Action look={isSolved && id === "match" ? "gold" : "play"} disabled={isSolved} onClick={() => pick(id)} className="relative px-3! mt-auto"><Pointer show={isPointing && id === "match"} />This one</Action>
              ) : (
                <Action look="plain" disabled={presses[id] >= PRESSES_NEEDED} onClick={() => press(id)} className="relative px-3! mt-auto"><Pointer show={isPointing && id === next} />{presses[id] >= PRESSES_NEEDED ? "Pressed twice" : presses[id] === 1 ? "Press again" : "Deliver"}</Action>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
