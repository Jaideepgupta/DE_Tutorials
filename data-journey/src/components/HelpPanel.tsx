import React from "react";
import { Lightbulb, Pointer as Hand } from "lucide-react";
import { getBronze, money } from "../game/rules";
import { LEVELS, type LevelInfo } from "../game/levels";
import type { World } from "../game/worlds";
import { WordList } from "./Concepts";
import { Action, Block } from "./kit";

const TRACKED_ID = 3;

const NOTES: Record<LevelInfo["id"], (world: World) => string> = {
  load: () => "Somebody typed the name in a hurry.",
  sort: () => "The Counter saved it as one row.",
  lake: () => "Floating in the lake with everything else.",
  bronze: () => "Kept just as it was typed.",
  silver: () => "Its name needs a wash.",
  gold: (world) => `Split into a number and four points, like ${world.labels.who.toLowerCase()} and ${world.labels.what.toLowerCase()}.`,
  change: () => "Same as yesterday, so it stays home.",
  repeat: () => "Delivered twice, counted once by the Matcher.",
  dashboard: () => "It's now part of every chart.",
};

interface HelpPanelProps {
  world: World;
  level: LevelInfo;
  isWon: boolean;
  onShowMe: () => void;
}

/** Hints for this level, and one bill to follow from start to finish. */
export const HelpPanel = ({ world, level, isWon, onShowMe }: HelpPanelProps) => {
  const bill = getBronze(world).find((row) => row.id === TRACKED_ID);
  const order = LEVELS.map((item) => item.id);
  const silver = order.indexOf("silver");
  const position = order.indexOf(level.id);
  const isTidy = position > silver || (position === silver && isWon);

  return (
    <div className="space-y-5">
      <section>
        <h2 className="font-semibold text-xl">In one line</h2>
        <WordList words={level.words} className="mt-2 space-y-2" />
      </section>
      <section className="border-t border-edge pt-4">
        <h2 className="flex items-center gap-2 font-semibold text-xl"><Lightbulb size={22} strokeWidth={2.75} className="fill-gold" aria-hidden="true" />Hints</h2>
        <ul className="mt-2 space-y-2.5 font-medium leading-snug">
          {level.hints.map((hint) => <li key={hint} className="pl-3 border-l-2 border-gold">{hint}</li>)}
        </ul>
        {!isWon && <Action look="gold" onClick={onShowMe} className="mt-4 w-full flex items-center justify-center gap-2"><Hand size={20} strokeWidth={2.75} aria-hidden="true" />Show me</Action>}
      </section>
      {bill && (
        <section className="border-t border-edge pt-4">
          <h2 className="font-semibold text-xl leading-tight">The golden thread: {world.bill} #{bill.id}</h2>
          <div className={`mt-2 rounded-2xl border p-3 font-semibold ${isTidy ? "border-edge bg-panel" : "border-dashed border-bronze bg-bronze/15"}`}>
            <p className="flex items-center gap-2 text-lg"><Block piece="who" size={28} />{isTidy ? bill.cleanWho : bill.who}</p>
            <p className="mt-1">{bill.what}, {bill.date}</p>
            <p>{bill.amount !== null && money(bill.amount)}</p>
          </div>
          <p className="mt-2 font-medium text-muted leading-snug">{level.id === "silver" && isWon ? "Its name is tidy now." : NOTES[level.id](world)}</p>
        </section>
      )}
      <section className="border-t border-edge pt-4">
        <h2 className="font-semibold text-lg leading-tight">At work</h2>
        <p className="mt-1 font-medium text-muted leading-snug">{level.tools}</p>
      </section>
    </div>
  );
};
