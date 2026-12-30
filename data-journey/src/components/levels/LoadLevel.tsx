"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { KeyRound } from "lucide-react";
import type { SourceTable } from "../../game/worlds";
import { CrmHouse, ErpStore, TruckCab } from "../art";
import { Pointer, type LevelProps } from "../kit";

type System = "crm" | "erp";

const LOOKS = {
  crm: { title: "CRM", about: "knows the people", Art: CrmHouse, box: "bg-crm-pale border-crm", chip: "bg-crm" },
  erp: { title: "ERP", about: "knows the money", Art: ErpStore, box: "bg-erp-pale border-erp", chip: "bg-erp" },
} as const;

const TableChip = ({ table, system }: { table: SourceTable; system: System }) => (
  <motion.span layoutId={table.name} className={`block rounded-lg px-3 py-1.5 text-white font-semibold border border-edge ${LOOKS[system].chip}`}>
    {table.name}
  </motion.span>
);

export const LoadLevel = ({ world, say, win, isPointing }: LevelProps) => {
  const [loaded, setLoaded] = useState<string[]>([]);
  const systems: System[] = ["crm", "erp"];
  const total = world.crm.length + world.erp.length;
  const next = [...world.crm, ...world.erp].find((table) => !loaded.includes(table.name));
  const isFull = loaded.length === total;

  const load = (table: SourceTable) => {
    const onTruck = [...loaded, table.name];
    setLoaded(onTruck);
    if (onTruck.length === total) win();
    else say(`${table.name} loaded. ${total - onTruck.length} to go.`, "good");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid sm:grid-cols-2 gap-6">
        {systems.map((system) => {
          const { title, about, Art, box } = LOOKS[system];
          return (
            <section key={system} aria-label={`${title} ${about}`}>
              <div className="flex items-end gap-3 mb-3">
                <Art className="w-32 sm:w-40" />
                <h2 className="pb-1 leading-tight"><span className="block text-3xl font-bold">{title}</span><span className="text-muted font-medium">{about}</span></h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {world[system].map((table) => {
                  const isLoaded = loaded.includes(table.name);
                  return (
                    <button key={table.name} type="button" disabled={isLoaded} onClick={() => load(table)} className={`relative text-left flex flex-col rounded-2xl border p-2.5 min-h-36 transition ${isLoaded ? "border-dashed border-edge bg-sub/50" : `${box} hover:-translate-y-1`}`}>
                      <Pointer show={isPointing && table === next} />
                      {isLoaded ? <span className="m-auto text-muted font-medium" aria-label={`${table.name} is on the truck`}>On the truck</span> : (
                        <>
                          <TableChip table={table} system={system} />
                          <ul className="mt-2 text-sm font-medium space-y-0.5 px-1">
                            {table.columns.map((column, i) => (
                              <li key={column} className="flex items-center gap-1.5">{column}{i === 0 && <KeyRound size={13} aria-label="the key" />}</li>
                            ))}
                          </ul>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      <motion.div animate={{ x: isFull ? "8%" : "0%" }} transition={{ delay: 0.5, duration: 1, ease: "easeInOut" }} className="order-first sm:order-last flex items-end max-w-2xl mx-auto w-[92%]">
        <div className="relative flex-1 mb-3">
          <div className="min-h-24 rounded-xl border border-edge bg-panel p-2.5 grid grid-cols-2 gap-2 content-end">
            {systems.flatMap((system) => world[system].filter((t) => loaded.includes(t.name)).map((table) => <TableChip key={table.name} table={table} system={system} />))}
          </div>
          <span className="absolute -bottom-3 left-8 size-6 rounded-full bg-slate-500 border-[6px] border-slate-900" />
        </div>
        <TruckCab className="w-20 shrink-0 -ml-1" />
      </motion.div>
    </div>
  );
};
