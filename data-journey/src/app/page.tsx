"use client";

import React, { useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { Star } from "lucide-react";
import { LEVELS, type LevelInfo } from "../game/levels";
import { WORLDS, type World } from "../game/worlds";
import { Building } from "../components/art";
import { Chunky, type LevelProps, type Tone } from "../components/kit";
import { ChangeLevel } from "../components/levels/ChangeLevel";
import { CleanLevel } from "../components/levels/CleanLevel";
import { DashboardLevel } from "../components/levels/DashboardLevel";
import { LoadLevel } from "../components/levels/LoadLevel";
import { SortLevel } from "../components/levels/SortLevel";
import { StarLevel } from "../components/levels/StarLevel";

const SCREENS: Record<LevelInfo["id"], React.ComponentType<LevelProps>> = {
  load: LoadLevel,
  sort: SortLevel,
  clean: CleanLevel,
  star: StarLevel,
  change: ChangeLevel,
  dashboard: DashboardLevel,
};

const TONES: Record<Tone, string> = { hint: "text-ink", good: "text-erp", oops: "text-crm" };

const Town = ({ onPick }: { onPick: (world: World) => void }) => (
  <main className="min-h-dvh flex flex-col overflow-hidden">
    <div className="text-center px-4 pt-12 sm:pt-20">
      <h1 className="text-5xl sm:text-7xl font-extrabold leading-none">Data Journey</h1>
      <p className="text-xl sm:text-2xl font-semibold mt-4 text-balance">Help messy data become a dashboard. Where shall we start?</p>
    </div>
    <div className="mt-auto pt-10 relative">
      <div className="absolute inset-x-0 bottom-0 h-28 bg-grass border-t-4 border-ink" />
      <ul className="relative max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-6 px-4 pb-8">
        {WORLDS.map((world) => (
          <li key={world.id}>
            <button type="button" onClick={() => onPick(world)} className="group w-full rounded-3xl">
              <Building id={world.id} className="w-full max-w-60 mx-auto transition-transform group-hover:-translate-y-2" />
              <span className="inline-block mt-2 bg-white border-4 border-ink rounded-2xl px-5 py-1 font-display font-bold text-xl group-hover:bg-gold">{world.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  </main>
);

const Finale = ({ world, onRestart }: { world: World; onRestart: () => void }) => (
  <main className="min-h-dvh grid place-items-center p-4">
    <div className="max-w-3xl w-full text-center py-8">
      <motion.svg initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", bounce: 0.5 }} viewBox="-6 -6 112 112" className="w-36 mx-auto" aria-hidden="true">
        <path d="M50 -6 66 34 106 50 66 66 50 106 34 66 -6 50 34 34z" fill="#ffc42e" stroke="#1c2452" strokeWidth="3" strokeLinejoin="round" />
      </motion.svg>
      <h1 className="text-4xl sm:text-5xl font-extrabold mt-4">You did a data engineer&apos;s job</h1>
      <p className="text-xl font-semibold mt-2">The {world.name.toLowerCase()} can see its numbers now. Here are the words you earned.</p>
      <dl className="mt-6 grid sm:grid-cols-2 gap-3 text-left">
        {LEVELS.flatMap((level) => level.words).map((word) => (
          <div key={word.term} className="bg-white rounded-2xl border-[3px] border-line px-4 py-2.5">
            <dt className="font-display font-bold text-lg leading-tight">{word.term}</dt>
            <dd className="font-semibold text-soft">{word.meaning}</dd>
          </div>
        ))}
      </dl>
      <Chunky className="mt-8" onClick={onRestart}>Play another place</Chunky>
    </div>
  </main>
);

interface GameProps {
  world: World;
  onHome: () => void;
  onFinish: () => void;
}

const Game = ({ world, onHome, onFinish }: GameProps) => {
  const [index, setIndex] = useState(0);
  const [won, setWon] = useState<string[]>([]);
  const [isWon, setIsWon] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: Tone } | null>(null);
  const level = LEVELS[index];
  const Screen = SCREENS[level.id];
  const isLast = index === LEVELS.length - 1;

  const open = (next: number) => {
    setIndex(next);
    setIsWon(false);
    setMessage(null);
    window.scrollTo(0, 0);
  };

  const win = () => {
    setIsWon(true);
    setWon((ids) => (ids.includes(level.id) ? ids : [...ids, level.id]));
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="bg-white border-b-4 border-ink px-3 sm:px-6 py-2 flex items-center gap-3 sm:gap-6">
        <button type="button" onClick={onHome} aria-label={`${world.name}. Choose another place`} className="shrink-0 rounded-xl hover:bg-sky p-1"><Building id={world.id} className="h-11 sm:h-12" /></button>
        <nav aria-label="Levels" className="flex-1">
          <ol className="flex items-center justify-between max-w-3xl mx-auto">
            {LEVELS.map((item, i) => {
              const isDone = won.includes(item.id);
              return (
                <li key={item.id}>
                  <button type="button" onClick={() => open(i)} aria-current={i === index ? "step" : undefined} className={`flex flex-col items-center rounded-xl px-1 sm:px-3 py-0.5 ${i === index ? "bg-sky" : "hover:bg-sky/60"}`}>
                    <Star size={26} strokeWidth={2.5} className={isDone ? "fill-gold text-ink" : i === index ? "fill-white text-ink" : "fill-white text-line"} aria-label={isDone ? "done" : "to do"} />
                    <span className={`font-display text-[11px] sm:text-base leading-tight ${i === index ? "font-extrabold" : "font-semibold text-soft"}`}>{item.name}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-4">
        <div className="text-center mb-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">{level.title}</h1>
          {level.task && <p className="text-lg sm:text-xl font-semibold mt-1 max-w-2xl mx-auto text-balance">{level.task}</p>}
        </div>
        <Screen key={level.id} world={world} say={(text, tone = "hint") => setMessage({ text, tone })} win={win} />
      </main>

      <footer className={`sticky bottom-0 border-t-4 border-ink px-4 py-3 ${isWon ? "bg-gold" : "bg-white"}`}>
        <div className="max-w-5xl mx-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 min-h-12">
          <div role="status" className="flex-1 min-w-0 basis-full sm:basis-auto">
            {isWon ? (
              <>
                <p className="font-display font-bold text-xl leading-tight">{level.praise}</p>
                <p className="font-semibold mt-0.5">{level.words.map((word, i) => <React.Fragment key={word.term}>{i > 0 && "; "}<strong>{word.term}</strong> {word.meaning}</React.Fragment>)}.</p>
              </>
            ) : (
              <p className={`font-bold text-lg leading-snug ${message ? TONES[message.tone] : "text-soft"}`}>{message?.text ?? "Tap to play. You can't break anything."}</p>
            )}
          </div>
          {isWon && <Chunky onClick={() => (isLast ? onFinish() : open(index + 1))} className="shrink-0 w-full sm:w-auto">{isLast ? "Finish" : "Next level"}</Chunky>}
        </div>
      </footer>
    </div>
  );
};

export default function Home() {
  const [world, setWorld] = useState<World | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  const goHome = () => {
    setWorld(null);
    setIsFinished(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      {!world && <Town onPick={setWorld} />}
      {world && !isFinished && <Game key={world.id} world={world} onHome={goHome} onFinish={() => setIsFinished(true)} />}
      {world && isFinished && <Finale world={world} onRestart={goHome} />}
    </MotionConfig>
  );
}
