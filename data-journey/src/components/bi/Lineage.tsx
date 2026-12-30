import React from "react";
import { motion } from "framer-motion";
import { getBronze, getChanges, getSilver, money, sum, type Bill } from "../../game/rules";
import type { World } from "../../game/worlds";

/** Walks one number backwards, from the dashboard to the buildings it came from. */
export const Lineage = ({ world, bills }: { world: World; bills: Bill[] }) => {
  const [bronze, silver] = [getBronze(world).length, getSilver(world).length];
  const changes = getChanges(world).filter((change) => change.kind !== "same").length;
  const steps = [
    { name: "BI layer", text: `The dashboard says ${money(sum(bills))}`, dot: "bg-play" },
    { name: "Gold", text: `${bills.length} ${world.bills} in the star, added up`, dot: "bg-gold" },
    { name: "CDC", text: `${changes} changes since yesterday`, dot: "bg-link" },
    { name: "Silver", text: `${silver} clean rows, 1 copy removed, 1 set aside`, dot: "bg-silver" },
    { name: "Bronze", text: `${bronze} rows, just as they came`, dot: "bg-bronze" },
    { name: "Source", text: "Typed into the CRM and the ERP", dot: "bg-crm" },
  ];
  return (
    <section aria-label="Data lineage" className="bg-panel border border-edge rounded-2xl p-4">
      <h2 className="font-semibold text-lg">Where did {money(sum(bills))} come from?</h2>
      <ol className="mt-3 grid sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {steps.map(({ name, text, dot }, i) => (
          <motion.li key={name} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.25 }} className="bg-sub border border-edge rounded-xl p-3">
            <p className="flex items-center gap-2 font-semibold"><span className={`size-3 rounded-full ${dot}`} />{name}</p>
            <p className="text-sm text-muted mt-1 leading-snug">{text}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
};
