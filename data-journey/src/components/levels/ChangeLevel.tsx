"use client";

import React, { useState } from "react";
import { getChanges, getCityTotals, money, type Change, type ChangeKind, type History } from "../../game/rules";
import { Block, Chunky, type LevelProps } from "../kit";

const FOUND: Record<Exclude<ChangeKind, "same">, string> = {
  new: "A new one!",
  changed: "This price changed!",
  removed: "This one was cancelled!",
};
const TAGS: Record<Exclude<ChangeKind, "same">, string> = { new: "New", changed: "Changed", removed: "Gone" };

const SpotTheChange = ({ world, say, onDone }: LevelProps & { onDone: () => void }) => {
  const changes = getChanges(world);
  const total = changes.filter((change) => change.kind !== "same").length;
  const [found, setFound] = useState<number[]>([]);
  const isDone = found.length === total;

  const check = ({ id, kind }: Change) => {
    if (found.includes(id)) return;
    if (kind === "same") {
      say("Same as yesterday, so it can stay home.", "oops");
      return;
    }
    const next = [...found, id];
    setFound(next);
    say(next.length === total ? `The truck carries ${total} boxes, not ${changes.length}. Much lighter!` : `${FOUND[kind]} ${total - next.length} more to find.`, "good");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      <p className="text-center text-lg font-semibold">The truck went yesterday. Today, only <strong>three</strong> things are different. Tap them.</p>
      <div className="bg-white rounded-3xl border-4 border-ink p-3 sm:p-4">
        <div className="grid grid-cols-[1.4fr_1fr_1fr] font-bold text-soft px-3 pb-2"><span>{world.labels.what}</span><span>Yesterday</span><span>Today</span></div>
        <ul className="space-y-1.5">
          {changes.map((change) => {
            const isFound = found.includes(change.id);
            return (
              <li key={change.id}>
                <button type="button" disabled={isDone} onClick={() => check(change)} className={`w-full grid grid-cols-[1.4fr_1fr_1fr] items-center text-left font-bold rounded-xl px-3 py-1 border-b-4 transition-colors ${isFound ? "bg-gold border-[#c99200]" : "bg-sky border-line enabled:hover:brightness-95"} ${isDone && !isFound ? "opacity-45" : ""}`}>
                  <span>{change.label}{isFound && change.kind !== "same" && <span className="ml-2 rounded-md bg-ink text-white text-xs px-1.5 py-0.5">{TAGS[change.kind]}</span>}</span>
                  <span>{change.before === null ? "nothing" : money(change.before)}</span>
                  <span>{change.after === null ? "nothing" : money(change.after)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="h-14 text-center">{isDone && <Chunky onClick={onDone}>Drive the truck</Chunky>}</div>
    </div>
  );
};

const RememberTheMove = ({ world, say, win }: LevelProps) => {
  const [history, setHistory] = useState<History | null>(null);
  const [mover] = world.people;
  const cities = getCityTotals(world, history ?? "keep");
  const biggest = Math.max(...getCityTotals(world, "erase").map((city) => city.total));

  const choose = (choice: History) => {
    setHistory(choice);
    if (choice === "keep") win();
    else say(`Oh no! Now it looks like ${mover.name} never lived in ${mover.city}. The past has changed. Try the other way.`, "oops");
  };

  const rows = {
    erase: [{ city: world.newCity, note: "always" }],
    keep: [{ city: mover.city, note: "until March" }, { city: world.newCity, note: "from April" }],
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <p className="text-center text-lg font-semibold"><strong>{mover.name}</strong> moved from {mover.city} to {world.newCity}. What should we do with the old city?</p>
      <div className="grid grid-cols-2 gap-4">
        <Chunky look={history === "erase" ? "gold" : "plain"} onClick={() => choose("erase")} aria-pressed={history === "erase"}>Rub it out</Chunky>
        <Chunky look={history === "keep" ? "gold" : "plain"} onClick={() => choose("keep")} aria-pressed={history === "keep"}>Keep both</Chunky>
      </div>
      {history && (
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-3xl border-4 border-ink p-4">
            <h2 className="font-bold text-xl mb-3">What we remember</h2>
            <ul className="space-y-2">
              {rows[history].map((row) => (
                <li key={row.city} className="flex items-center gap-2 bg-crm-pale rounded-xl p-2 font-bold"><Block piece="who" size={32} /><span>{mover.name}, {row.city}<span className="block text-sm text-soft">{row.note}</span></span></li>
              ))}
            </ul>
          </div>
          <div className="bg-white rounded-3xl border-4 border-ink p-4">
            <h2 className="font-bold text-xl mb-3">{mover.name}&apos;s money, by city</h2>
            <ul className="space-y-3">
              {cities.map((city) => (
                <li key={city.city} className="font-bold">
                  <span className="flex justify-between"><span>{city.city}</span><span>{money(city.total)}</span></span>
                  <span className="block h-5 rounded-md bg-sky overflow-hidden"><span className="block h-full rounded-md bg-play transition-[width] duration-700" style={{ width: `${(100 * city.total) / biggest}%` }} /></span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export const ChangeLevel = (props: LevelProps) => {
  const [hasDriven, setHasDriven] = useState(false);
  const drive = () => {
    setHasDriven(true);
    props.say("Delivered! One more change to deal with.");
  };
  return hasDriven ? <RememberTheMove {...props} /> : <SpotTheChange {...props} onDone={drive} />;
};
