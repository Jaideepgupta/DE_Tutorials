"use client";

import React from "react";
import { motion } from "framer-motion";
import { CalendarDays, IndianRupee, MapPin, Package, Pointer as Hand, User } from "lucide-react";
import type { Piece, World } from "../game/worlds";

export type Tone = "hint" | "good" | "oops";

/** What every level receives. */
export interface LevelProps {
  world: World;
  say: (text: string, tone?: Tone) => void;
  win: () => void;
  /** True after "Show me": the level points at the next thing to tap. */
  isPointing: boolean;
}

/** A bouncing hand. Its parent needs `relative`. */
export const Pointer = ({ show }: { show: boolean }) =>
  show ? (
    <motion.span aria-hidden="true" animate={{ y: [0, 7, 0] }} transition={{ repeat: Infinity, duration: 0.7 }} className="absolute right-1 -bottom-5 z-10 grid place-items-center size-9 rounded-full bg-gold ring-4 ring-gold/30 text-slate-900 pointer-events-none">
      <Hand size={19} strokeWidth={2.75} />
    </motion.span>
  ) : null;

/** Who comes from the CRM; everything else comes from the ERP. */
const PIECES: Record<Piece, { Icon: typeof User; className: string }> = {
  who: { Icon: User, className: "bg-crm" },
  what: { Icon: Package, className: "bg-erp" },
  where: { Icon: MapPin, className: "bg-erp" },
  when: { Icon: CalendarDays, className: "bg-erp" },
  amount: { Icon: IndianRupee, className: "bg-erp" },
};

/** The little block that stands for one kind of data, on every screen. */
export const Block = ({ piece, size = 40 }: { piece: Piece; size?: number }) => {
  const { Icon, className } = PIECES[piece];
  return (
    <span className={`inline-grid place-items-center shrink-0 rounded-lg text-white ${className}`} style={{ width: size, height: size }}>
      <Icon size={size * 0.52} strokeWidth={2.5} aria-hidden="true" />
    </span>
  );
};

const BUTTONS = {
  play: "bg-play text-white border-play shadow-lg shadow-blue-500/20 hover:bg-blue-500",
  plain: "bg-sub text-main border-edge hover:border-link",
  gold: "bg-gold text-slate-900 border-gold hover:brightness-105",
} as const;

interface ActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  look?: keyof typeof BUTTONS;
}

export const Action = ({ look = "play", className = "", ...props }: ActionProps) => (
  <button type="button" className={`font-semibold px-5 py-2.5 rounded-xl border transition active:scale-[0.98] ${BUTTONS[look]} ${className}`} {...props} />
);

const MEDALS = ["Bronze", "Silver", "Gold"] as const;
const MEDAL_COLORS = { Bronze: "bg-bronze", Silver: "bg-silver", Gold: "bg-gold" } as const;

export const Medals = ({ reached }: { reached: (typeof MEDALS)[number] }) => {
  const current = MEDALS.indexOf(reached);
  return (
    <ol className="flex items-center justify-center" aria-label={`The data is ${reached} now`}>
      {MEDALS.map((medal, i) => (
        <li key={medal} className="flex items-center">
          {i > 0 && <span className={`w-8 sm:w-14 h-1 ${i <= current ? "bg-good" : "bg-edge"}`} />}
          <span className={`rounded-full px-4 py-0.5 text-sm font-semibold border transition-colors ${i <= current ? `${MEDAL_COLORS[medal]} text-slate-900 border-transparent` : "bg-sub text-muted border-edge"}`}>{medal}</span>
        </li>
      ))}
    </ol>
  );
};
