"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { FIRST_TRIP, getBronze } from "../../game/rules";
import { BillRow } from "../BillRow";
import { TruckCab } from "../art";
import { Action, Medals, Pointer, type LevelProps } from "../kit";

export const BronzeLevel = ({ world, say, win, isPointing }: LevelProps) => {
  const [trips, setTrips] = useState(0);
  const [isKept, setIsKept] = useState(false);
  const rows = getBronze(world);
  const messy = rows.find((row) => row.problem === "spelling");
  const landed = trips === 0 ? [] : trips === 1 ? rows.slice(0, FIRST_TRIP) : rows;

  const unload = () => {
    setTrips(trips + 1);
    if (trips === 0) say("Bump! The truck broke down. It isn't sure what arrived, so it will send some boxes again.", "oops");
    else say(`Everything is here. But number ${rows[FIRST_TRIP].id} came twice, and some rows look odd.`);
  };

  const keep = () => {
    setIsKept(true);
    win();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Medals reached="Bronze" />
      <div className="min-h-24 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center">
        {trips < 2 ? (
          <>
            <motion.div key={trips} initial={{ x: -80, rotate: 0 }} animate={{ x: 0, rotate: trips === 1 ? -6 : 0 }}><TruckCab className="w-16" /></motion.div>
            <Action onClick={unload} className="relative"><Pointer show={isPointing} />{trips === 0 ? "Unload the truck" : "Send the truck again"}</Action>
          </>
        ) : (
          <>
            <p className="basis-full text-lg font-medium">&ldquo;{messy?.who}&rdquo; is written wrong. What should we do <strong>here in Bronze</strong>?</p>
            <Action look="plain" disabled={isKept} onClick={() => say("Not here! If we fix it wrongly, the first copy is gone for good. We clean in the next level.", "oops")}>Fix it now</Action>
            <Action look={isKept ? "gold" : "plain"} disabled={isKept} onClick={keep} className="relative"><Pointer show={isPointing} />Keep it just as it came</Action>
          </>
        )}
      </div>
      <div className="rounded-2xl border-2 border-bronze bg-panel p-3 sm:p-4 min-h-40">
        {landed.length === 0 && <p className="text-center font-semibold text-xl py-10">The Bronze shelf is empty.</p>}
        <ul className="space-y-1.5">
          {landed.map((row, i) => (
            <motion.li key={row.key} initial={{ opacity: 0, x: -60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: (i < FIRST_TRIP ? i : i - FIRST_TRIP) * 0.08 }} className="bg-sub rounded-lg px-2.5 py-1 border border-edge">
              <BillRow row={row} />
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
};
