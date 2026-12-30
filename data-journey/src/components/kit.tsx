"use client";

import React from "react";
import { CalendarDays, IndianRupee, MapPin, Package, User } from "lucide-react";
import type { Piece, World } from "../game/worlds";

export type Tone = "hint" | "good" | "oops";

/** What every level receives. */
export interface LevelProps {
  world: World;
  say: (text: string, tone?: Tone) => void;
  win: () => void;
}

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
    <span className={`inline-grid place-items-center shrink-0 rounded-lg text-white border-b-4 border-black/25 ${className}`} style={{ width: size, height: size }}>
      <Icon size={size * 0.52} strokeWidth={2.5} aria-hidden="true" />
    </span>
  );
};

const BUTTONS = {
  play: "bg-play text-white border-play-deep hover:brightness-110",
  plain: "bg-white text-ink border-line hover:bg-sky",
  gold: "bg-gold text-ink border-[#c99200] hover:brightness-105",
} as const;

interface ChunkyProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  look?: keyof typeof BUTTONS;
}

export const Chunky = ({ look = "play", className = "", ...props }: ChunkyProps) => (
  <button
    type="button"
    className={`font-display font-bold text-lg px-6 py-2.5 rounded-2xl border-b-[5px] active:border-b-0 active:translate-y-[5px] active:mb-[5px] transition-[filter] ${BUTTONS[look]} ${className}`}
    {...props}
  />
);

const MEDALS = ["Bronze", "Silver", "Gold"] as const;
const MEDAL_COLORS = { Bronze: "bg-bronze", Silver: "bg-silver", Gold: "bg-gold" } as const;

export const Medals = ({ reached }: { reached: (typeof MEDALS)[number] }) => {
  const current = MEDALS.indexOf(reached);
  return (
    <ol className="flex items-center justify-center" aria-label={`The data is ${reached} now`}>
      {MEDALS.map((medal, i) => (
        <li key={medal} className="flex items-center">
          {i > 0 && <span className={`w-8 sm:w-14 h-2 ${i <= current ? "bg-ink" : "bg-line"}`} />}
          <span className={`rounded-full px-4 py-1 font-display font-bold border-4 transition-colors ${i <= current ? `${MEDAL_COLORS[medal]} text-ink border-ink` : "bg-white/60 text-soft border-line"}`}>{medal}</span>
        </li>
      ))}
    </ol>
  );
};
