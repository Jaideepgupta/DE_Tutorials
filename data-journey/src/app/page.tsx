"use client";

import React, { useState } from "react";
import { MotionConfig } from "framer-motion";
import { LEVELS, type LevelInfo } from "../game/levels";
import { WORLDS, type World } from "../game/worlds";
import { Building } from "../components/art";
import { HelpPanel } from "../components/HelpPanel";
import { Action, type LevelProps, type Tone } from "../components/kit";
import { StageMap } from "../components/StageMap";
import { BronzeLevel } from "../components/levels/BronzeLevel";
import { ChangeLevel } from "../components/levels/ChangeLevel";
import { DashboardLevel } from "../components/levels/DashboardLevel";
import { GoldLevel } from "../components/levels/GoldLevel";
import { LoadLevel } from "../components/levels/LoadLevel";
import { RepeatLevel } from "../components/levels/RepeatLevel";
import { SilverLevel } from "../components/levels/SilverLevel";
import { SortLevel } from "../components/levels/SortLevel";

const SCREENS: Record<LevelInfo["id"], React.ComponentType<LevelProps>> = {
  load: LoadLevel,
  sort: SortLevel,
  bronze: BronzeLevel,
  silver: SilverLevel,
  gold: GoldLevel,
  change: ChangeLevel,
  repeat: RepeatLevel,
  dashboard: DashboardLevel,
};

const TONES: Record<Tone, string> = { hint: "text-main", good: "text-good", oops: "text-bad" };

const Header = ({ isEli5, onToggle, children }: { isEli5: boolean; onToggle: () => void; children?: React.ReactNode }) => (
  <header className="bg-panel border-b border-edge px-4 sm:px-6 py-2 flex items-center justify-between gap-3">
    <div className="flex items-center gap-3 sm:gap-5 min-w-0">
      <span className={`text-lg sm:text-2xl font-bold tracking-tight whitespace-nowrap ${isEli5 ? "bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-transparent bg-clip-text" : ""}`}>Data Journey</span>
      {children}
    </div>
    <button type="button" role="switch" aria-checked={isEli5} aria-label="ELI5 mode" onClick={onToggle} className="shrink-0 flex items-center gap-2.5 bg-sub border border-edge rounded-lg px-3 py-1.5 text-xs">
      <span className={`hidden sm:inline ${isEli5 ? "text-muted" : "text-link font-semibold"}`}>Engineer Mode</span>
      <span className={`w-10 h-5 rounded-full p-1 transition-colors ${isEli5 ? "bg-purple-600" : "bg-slate-600"}`}><span className={`block size-3 rounded-full bg-white transition-transform ${isEli5 ? "translate-x-5" : ""}`} /></span>
      <span className={isEli5 ? "text-link font-semibold" : "text-muted"}>ELI5<span className="hidden sm:inline"> Mode</span></span>
    </button>
  </header>
);

const Town = ({ onPick }: { onPick: (world: World) => void }) => (
  <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8 sm:py-14">
    <h1 className="text-3xl sm:text-5xl font-bold tracking-tight max-w-2xl">Follow messy data until it becomes a dashboard</h1>
    <p className="text-lg text-muted mt-4">Eight small stages, and you do the work in each one. Pick a place to start.</p>
    <ul className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
      {WORLDS.map((world) => (
        <li key={world.id}>
          <button type="button" onClick={() => onPick(world)} className="group w-full bg-panel border border-edge rounded-2xl p-4 sm:p-6 shadow-xl transition-colors hover:border-link">
            <Building id={world.id} className="w-full max-w-44 mx-auto transition-transform group-hover:-translate-y-1" />
            <span className="block mt-4 font-semibold text-lg">{world.name}</span>
          </button>
        </li>
      ))}
    </ul>
  </main>
);

const Finale = ({ world, onRestart }: { world: World; onRestart: () => void }) => (
  <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8">
    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">You did a data engineer&apos;s job</h1>
    <p className="text-lg text-muted mt-2">The {world.name.toLowerCase()} can see its numbers now. Here are the words you earned.</p>
    <dl className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {LEVELS.flatMap((level) => level.words).map((word) => (
        <div key={word.term} className="bg-panel rounded-xl border border-edge px-4 py-3">
          <dt className="font-semibold text-link">{word.term}</dt>
          <dd className="text-muted">{word.meaning}</dd>
        </div>
      ))}
    </dl>
    <Action className="mt-8" onClick={onRestart}>Play another place</Action>
  </main>
);

interface GameProps {
  world: World;
  isEli5: boolean;
  onFinish: () => void;
}

const Game = ({ world, isEli5, onFinish }: GameProps) => {
  const [index, setIndex] = useState(0);
  const [won, setWon] = useState<string[]>([]);
  const [isWon, setIsWon] = useState(false);
  const [message, setMessage] = useState<{ text: string; tone: Tone } | null>(null);
  const [isPointing, setIsPointing] = useState(false);
  const level = LEVELS[index];
  const Screen = SCREENS[level.id];
  const isLast = index === LEVELS.length - 1;

  const open = (next: number) => {
    setIndex(next);
    setIsWon(false);
    setMessage(null);
    setIsPointing(false);
    window.scrollTo(0, 0);
  };

  const win = () => {
    setIsWon(true);
    setIsPointing(false);
    setWon((ids) => (ids.includes(level.id) ? ids : [...ids, level.id]));
  };

  const say = (text: string, tone: Tone = "hint") => {
    setMessage({ text, tone });
    setIsPointing(false);
  };

  const help = <HelpPanel world={world} level={level} isWon={isWon} onShowMe={() => setIsPointing(true)} />;

  return (
    <>
      <StageMap index={index} won={won} isEli5={isEli5} onOpen={open} />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-4 grid lg:grid-cols-[1fr_18rem] gap-5 items-start">
        <div className="min-w-0 space-y-4">
          <div className="bg-panel border border-edge rounded-2xl shadow-md px-5 py-4">
            <h1 className="text-2xl font-bold">{level.title}</h1>
            <p className="mt-1.5 text-muted text-sm sm:text-base"><strong className="font-semibold text-link">Why does this stage exist?</strong> {level.why}</p>
            {level.task && <p className="mt-2 font-semibold">{level.task}</p>}
          </div>
          <Screen key={level.id} world={world} say={say} win={win} isPointing={isPointing} />
        </div>
        <aside aria-label="Help" className="hidden lg:block bg-panel rounded-2xl border border-edge shadow-md p-4">{help}</aside>
        <details className="lg:hidden order-first bg-panel rounded-2xl border border-edge px-4 py-2">
          <summary className="font-semibold cursor-pointer">Need a hint?</summary>
          <div className="pt-3 pb-2">{help}</div>
        </details>
      </main>

      <footer className={`sticky bottom-0 z-20 bg-panel border-t-2 px-4 py-3 ${isWon ? "border-good" : "border-edge"}`}>
        <div className="max-w-7xl mx-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 min-h-11">
          <div role="status" className="flex-1 min-w-0 basis-full sm:basis-auto">
            {isWon ? (
              <>
                <p className="font-semibold text-good">{level.praise}</p>
                <p className="text-sm text-muted mt-0.5">{level.words.map((word, i) => <React.Fragment key={word.term}>{i > 0 && "; "}<strong className="text-main">{word.term}</strong>: {word.meaning}</React.Fragment>)}.</p>
              </>
            ) : (
              <p className={`font-medium ${message ? TONES[message.tone] : "text-muted"}`}>{message?.text ?? "Tap to play. You can't break anything."}</p>
            )}
          </div>
          {isWon && <Action onClick={() => (isLast ? onFinish() : open(index + 1))} className="shrink-0 w-full sm:w-auto">{isLast ? "Finish" : "Next stage"}</Action>}
        </div>
      </footer>
    </>
  );
};

export default function Home() {
  const [world, setWorld] = useState<World | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [isEli5, setIsEli5] = useState(false);

  const goHome = () => {
    setWorld(null);
    setIsFinished(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={`min-h-dvh flex flex-col ${isEli5 ? "eli5-theme" : ""}`}>
        <Header isEli5={isEli5} onToggle={() => setIsEli5(!isEli5)}>
          {world && <button type="button" onClick={goHome} className="truncate text-sm text-muted border border-edge rounded-lg px-3 py-1.5 hover:border-link">{world.name}<span className="hidden sm:inline">, change place</span></button>}
        </Header>
        {!world && <Town onPick={setWorld} />}
        {world && !isFinished && <Game key={world.id} world={world} isEli5={isEli5} onFinish={() => setIsFinished(true)} />}
        {world && isFinished && <Finale world={world} onRestart={goHome} />}
      </div>
    </MotionConfig>
  );
}
