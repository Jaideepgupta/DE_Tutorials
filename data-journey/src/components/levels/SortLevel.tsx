"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, RefreshCw, Search, Trophy, Zap } from "lucide-react";
import { getSilver, money, shelvesToOpen, sum, toShelves, type Field, type Layout } from "../../game/rules";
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

const Step = ({ part, children }: { part: number; children: React.ReactNode }) => (
  <div className="text-center">
    <p className="text-sm text-muted font-medium">Part {part} of 3</p>
    <h2 className="text-xl sm:text-2xl font-bold mt-0.5">{children}</h2>
  </div>
);

type PartProps = LevelProps & { onDone: () => void };

const PickHelper = ({ world, say, isPointing, onDone }: PartProps) => {
  const { labels } = world;
  const jobs: { text: string; helper: Helper; why: string }[] = [
    { text: `Save one new ${labels.who.toLowerCase()}`, helper: "counter", why: "Yes! Saving one row is quick work for the Counter." },
    { text: `Which ${labels.what.toLowerCase()} earned the most this year?`, helper: "detective", why: "Yes! The Detective reads one column, all the way down." },
  ];
  const [index, setIndex] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const job = jobs[index];

  const pick = (helper: Helper) => {
    if (helper !== job.helper) {
      say(helper === "counter" ? "Hmm. That needs lots of rows, and the Counter does one at a time." : "Hmm. That's only one row. The Detective is for big questions.", "oops");
      return;
    }
    setIsSolved(true);
    say(job.why, "good");
  };

  const next = () => {
    if (index === jobs.length - 1) {
      onDone();
      return;
    }
    setIndex(index + 1);
    setIsSolved(false);
    say("Who should do this one?");
  };

  return (
    <>
      <Step part={1}>Who should do this: &ldquo;{job.text}&rdquo;</Step>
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
      <div className="h-12 text-center">{isSolved && <Action onClick={next}>Next</Action>}</div>
    </>
  );
};

const HOP_SECONDS = 0.8;

const Race = ({ world, say, isPointing, onDone }: PartProps) => {
  const [phase, setPhase] = useState<"ready" | "racing" | "done">("ready");
  const hops = [world.crm[0].name, world.erp[0].name, world.erp[1].name];
  const isMoving = phase !== "ready";

  const finish = () => {
    setPhase("done");
    say("The Counter hopped between linked tables. The Detective had them joined already.", "good");
  };

  const lane = (text: string, i: number, isLast: boolean) => (
    <li key={text} className="relative overflow-hidden rounded-lg border border-edge bg-sub px-3 py-2 font-medium">
      {isMoving && <motion.span initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: HOP_SECONDS, delay: i * HOP_SECONDS, ease: "linear" }} onAnimationComplete={isLast ? finish : undefined} className="absolute inset-y-0 left-0 bg-good/25" />}
      <span className="relative">{text}</span>
    </li>
  );

  return (
    <>
      <Step part={2}>What did {world.people[0].name} buy, and for how much?</Step>
      <div className="grid sm:grid-cols-2 gap-4">
        <section className="rounded-2xl border border-crm bg-crm-pale p-4">
          <h3 className="font-bold text-lg flex items-center gap-2"><Zap size={20} aria-hidden="true" />OLTP</h3>
          <p className="text-muted mb-3">Linked tables. Nothing is written twice, but it has to hop.</p>
          <ol className="space-y-2">{hops.map((name, i) => lane(`${i + 1}. Look in ${name}`, i, i === hops.length - 1))}</ol>
        </section>
        <section className="rounded-2xl border border-erp bg-erp-pale p-4">
          <h3 className="font-bold text-lg flex items-center gap-2"><Search size={20} aria-hidden="true" />OLAP{phase === "done" && <span className="ml-auto flex items-center gap-1.5 text-gold"><Trophy size={18} aria-hidden="true" />Winner</span>}</h3>
          <p className="text-muted mb-3">Joined ahead of time, so there is one place to look.</p>
          <ol>{lane("1. Look in the joined table", 0, false)}</ol>
        </section>
      </div>
      <div className="h-12 text-center">
        {phase === "ready" && <Action onClick={() => setPhase("racing")} className="relative"><Pointer show={isPointing} />Start race</Action>}
        {phase === "done" && <Action onClick={onDone}>Next</Action>}
      </div>
    </>
  );
};

const CELLS: Record<Field, string> = {
  id: "bg-slate-600 text-white",
  who: "bg-crm text-white",
  what: "bg-erp text-white",
  amount: "bg-gold text-slate-900",
};

const TurnShelves = ({ world, say, win, isPointing }: LevelProps) => {
  const [layout, setLayout] = useState<Layout>("rows");
  const bills = getSilver(world).slice(0, ROWS);
  const shelves = toShelves(bills, layout);
  const opened = shelvesToOpen(shelves, "amount");
  const isColumns = layout === "columns";
  const names: Record<Field, string> = { id: "All numbers", who: `All ${world.labels.who.toLowerCase()}s`, what: `All ${world.labels.what.toLowerCase()}s`, amount: "All amounts" };

  const turn = () => {
    setLayout(isColumns ? "rows" : "columns");
    if (isColumns) say("Back to rows: great for saving one new row, slow for adding up.");
    else win();
  };

  return (
    <>
      <Step part={3}>Add up the yellow amounts. How many shelves must we open?</Step>
      <div className="rounded-2xl border border-edge bg-panel p-3 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <p className="font-semibold">{isColumns ? "Column-wise: one shelf for each column" : `Row-wise: one shelf for each ${world.bill}`}</p>
          <Action look={isColumns ? "plain" : "play"} onClick={turn} className="relative flex items-center gap-2"><Pointer show={isPointing && !isColumns} /><RefreshCw size={18} aria-hidden="true" />{isColumns ? "Back to rows" : "Turn rows into columns"}</Action>
        </div>
        <ul className="grid lg:grid-cols-2 gap-3">
          {shelves.map((shelf, i) => {
            const isOpen = shelf.some((cell) => cell.field === "amount");
            return (
              <li key={i} className={`rounded-xl border-2 p-2 transition-colors duration-500 ${isOpen ? "border-gold bg-gold/10" : "border-edge bg-sub opacity-60"}`}>
                <p className="flex items-center justify-between text-sm font-medium mb-1.5 px-1"><span>{isColumns ? names[shelf[0].field] : `${world.bill.charAt(0).toUpperCase()}${world.bill.slice(1)} #${shelf[0].id}`}</span>{isOpen && <span>open</span>}</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {shelf.map((cell) => (
                    <motion.span key={`${cell.id}-${cell.field}`} layoutId={`cell-${cell.id}-${cell.field}`} transition={{ type: "spring", bounce: 0.15, duration: 0.9 }} className={`grid place-items-center rounded-md px-1 py-1.5 text-center text-xs sm:text-sm font-semibold leading-tight ${CELLS[cell.field]}`}>{cell.text}</motion.span>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-center text-lg"><strong className={isColumns ? "text-good" : "text-bad"}>{opened} {opened === 1 ? "shelf" : "shelves"} to open</strong> to get {money(sum(bills))}{isColumns && <Check size={20} className="inline ml-1.5 text-good" aria-hidden="true" />}</p>
      </div>
    </>
  );
};

export const SortLevel = (props: LevelProps) => {
  const [part, setPart] = useState(1);
  const go = (next: number, text: string) => () => {
    setPart(next);
    props.say(text);
  };
  return (
    <div className="space-y-4 ">
      {part === 1 && <PickHelper {...props} onDone={go(2, "Same question for both. Who gets there first?")} />}
      {part === 2 && <Race {...props} onDone={go(3, "The Detective has one more trick: how the boxes sit on the shelves.")} />}
      {part === 3 && <TurnShelves {...props} />}
    </div>
  );
};
