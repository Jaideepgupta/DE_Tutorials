"use client";

import React, { useState } from "react";
import { Search, Zap } from "lucide-react";
import { Action, Pointer, type LevelProps } from "../kit";

type Helper = "counter" | "detective";
const ROWS = 4;
const COLUMNS = 5;

const HELPERS = {
  counter: { name: "Counter", term: "OLTP", about: "One small thing, super fast", Icon: Zap, look: "border-crm bg-crm-pale", lit: "bg-crm" },
  detective: { name: "Detective", term: "OLAP", about: "Reads lots, answers big questions", Icon: Search, look: "border-erp bg-erp-pale", lit: "bg-erp" },
} as const;

/** The Counter touches one row; the Detective reads one column all the way down. */
const MiniTable = ({ helper, isLit }: { helper: Helper; isLit: boolean }) => (
  <span className="grid gap-1 w-full max-w-52 mx-auto" style={{ gridTemplateColumns: `repeat(${COLUMNS}, 1fr)` }} aria-hidden="true">
    {Array.from({ length: ROWS * COLUMNS }, (_, i) => {
      const isTouched = helper === "counter" ? Math.floor(i / COLUMNS) === 1 : i % COLUMNS === 3;
      return <span key={i} className={`h-4 rounded transition-colors duration-500 ${isLit && isTouched ? HELPERS[helper].lit : "bg-panel border-2 border-edge"}`} />;
    })}
  </span>
);

export const SortLevel = ({ world, say, win, isPointing }: LevelProps) => {
  const { labels, people } = world;
  const jobs: { text: string; helper: Helper; why: string }[] = [
    { text: `Save one new ${labels.who.toLowerCase()}`, helper: "counter", why: "Yes! Saving one row is quick work for the Counter." },
    { text: `Which ${labels.what.toLowerCase()} earned the most this year?`, helper: "detective", why: "Yes! The Detective reads one column, all the way down." },
    { text: `Fix the spelling of ${people[1].name}'s name`, helper: "counter", why: "Yes! Only one row changes." },
    { text: "Did we earn more in January or March?", helper: "detective", why: "Yes! That means adding up lots of rows." },
  ];
  const [index, setIndex] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const job = jobs[index];
  const isLast = index === jobs.length - 1;

  const pick = (helper: Helper) => {
    if (helper !== job.helper) {
      say(helper === "counter" ? "Hmm. That needs lots of rows, and the Counter does one at a time." : "Hmm. That's only one row. The Detective is for big questions.", "oops");
      return;
    }
    setIsSolved(true);
    say(job.why, "good");
    if (isLast) win();
  };

  const next = () => {
    setIndex(index + 1);
    setIsSolved(false);
    say("Who should do this one?");
  };

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div className="bg-panel rounded-2xl border border-edge p-4 text-center">
        <p className="text-muted font-semibold">Job {index + 1} of {jobs.length}</p>
        <p className="font-semibold text-2xl sm:text-3xl mt-1 text-balance">{job.text}</p>
        <div className="mt-2 h-14">{isSolved && !isLast && <Action onClick={next}>Next job</Action>}</div>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:gap-6">
        {(Object.keys(HELPERS) as Helper[]).map((id) => {
          const { name, term, about, Icon, look } = HELPERS[id];
          return (
            <button key={id} type="button" disabled={isSolved} onClick={() => pick(id)} className={`relative rounded-2xl border p-3 sm:p-4 transition ${look} ${isSolved ? "" : "hover:-translate-y-1"}`}>
              <Pointer show={isPointing && !isSolved && job.helper === id} />
              <Icon size={34} strokeWidth={2.5} className="mx-auto" aria-hidden="true" />
              <span className="block font-bold text-2xl leading-tight">{name}</span>
              <span className="block font-semibold text-muted">{term}</span>
              <span className="block font-medium mt-1 mb-2.5 text-balance">{about}</span>
              <MiniTable helper={id} isLit={isSolved && job.helper === id} />
            </button>
          );
        })}
      </div>
    </div>
  );
};
