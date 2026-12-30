import React from "react";
import { motion } from "framer-motion";
import { Check, Circle, Zap } from "lucide-react";
import { LEVELS } from "../game/levels";

/** One pastel per stage, used in ELI5 mode. */
const PASTELS = [
  "bg-purple-100 text-purple-700 border-purple-300",
  "bg-pink-100 text-pink-700 border-pink-300",
  "bg-sky-100 text-sky-700 border-sky-300",
  "bg-orange-100 text-orange-700 border-orange-300",
  "bg-slate-100 text-slate-600 border-slate-300",
  "bg-yellow-100 text-yellow-700 border-yellow-400",
  "bg-teal-100 text-teal-700 border-teal-300",
  "bg-blue-100 text-blue-700 border-blue-300",
  "bg-emerald-100 text-emerald-700 border-emerald-300",
];

interface StageMapProps {
  index: number;
  won: string[];
  isEli5: boolean;
  onOpen: (index: number) => void;
}

/** The whole pipeline, with a glow on the stage being played. */
export const StageMap = ({ index, won, isEli5, onOpen }: StageMapProps) => (
  <nav aria-label="Stages" className="bg-sub border-b border-edge px-3 sm:px-6 pt-4 pb-2.5">
    <ol className="flex items-start">
      {LEVELS.map((level, i) => {
        const isActive = i === index;
        const isDone = won.includes(level.id);
        const Icon = isActive ? Zap : isDone ? Check : Circle;
        const engineer = isActive ? "bg-play text-white border-white" : isDone ? "bg-emerald-600 text-white border-emerald-600" : "bg-panel text-muted border-edge";
        return (
          <li key={level.id} className="relative flex-1 flex justify-center">
            {i > 0 && <span className={`absolute top-3.5 right-1/2 w-full h-1 ${won.includes(LEVELS[i - 1].id) ? "bg-emerald-500" : "bg-edge"}`} />}
            <button type="button" onClick={() => onOpen(i)} aria-current={isActive ? "step" : undefined} className="relative z-10 flex flex-col items-center gap-1.5 rounded-lg group">
              <span className={`relative grid place-items-center size-8 rounded-full border-2 transition-transform ${isActive ? "scale-115" : "group-hover:scale-110"} ${isEli5 ? PASTELS[i] : engineer}`}>
                {isActive && <motion.span layoutId="glow" className="absolute inset-0 rounded-full" style={{ boxShadow: "0 0 20px 3px var(--glow)" }} />}
                <Icon size={16} strokeWidth={2.5} aria-label={isDone ? "done" : "to do"} className="relative" />
              </span>
              <span className={`text-xs whitespace-nowrap ${isActive ? "font-bold text-link" : `sr-only sm:not-sr-only font-medium ${isDone ? "text-good" : "text-muted"}`}`}>{isEli5 ? level.name : level.term}</span>
            </button>
          </li>
        );
      })}
    </ol>
  </nav>
);
