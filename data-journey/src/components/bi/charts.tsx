import React from "react";
import { motion } from "framer-motion";
import { money } from "../../game/rules";

export type Rows = { name: string; total: number }[];

const biggestOf = (rows: Rows) => Math.max(...rows.map((row) => row.total));
const describe = (rows: Rows) => rows.map((row) => `${row.name} ${money(row.total)}`).join(", ");

export const Bars = ({ rows, colour }: { rows: Rows; colour: string }) => (
  <ul className="space-y-1">
    {rows.map((row) => (
      <li key={row.name} className="grid grid-cols-[5.5rem_1fr] items-center gap-2 text-xs">
        <span className="text-right leading-tight">{row.name}</span>
        <span className="flex items-center gap-1.5 border-l border-slate-300">
          <motion.span initial={{ width: 0 }} animate={{ width: `${(58 * row.total) / biggestOf(rows)}%` }} transition={{ duration: 0.6 }} className="h-5 shrink-0" style={{ background: colour }} />
          <span className="whitespace-nowrap">{money(row.total)}</span>
        </span>
      </li>
    ))}
  </ul>
);

export const Columns = ({ rows, colour }: { rows: Rows; colour: string }) => (
  <ul className="flex items-end justify-around gap-2 h-36">
    {rows.map((row) => (
      <li key={row.name} className="flex-1 max-w-20 h-full flex flex-col justify-end text-center text-xs">
        <span>{money(row.total)}</span>
        <motion.span initial={{ height: 0 }} animate={{ height: `${(62 * row.total) / biggestOf(rows)}%` }} transition={{ duration: 0.6 }} className="rounded-t-sm" style={{ background: colour }} />
        <span className="border-t border-slate-300 pt-1 leading-tight min-h-8">{row.name}</span>
      </li>
    ))}
  </ul>
);

export const Trend = ({ rows, colour, isFilled = false }: { rows: Rows; colour: string; isFilled?: boolean }) => {
  const points = rows.map((row, i) => ({ ...row, x: 16 + (i * 168) / Math.max(1, rows.length - 1), y: 72 - (54 * row.total) / biggestOf(rows) }));
  const line = points.map((p) => `${p.x},${p.y}`).join(" ");
  return (
    <svg viewBox="0 0 200 92" className="w-full max-h-40" role="img" aria-label={describe(rows)}>
      <line x1="8" x2="192" y1="76" y2="76" stroke="#cbd5e1" />
      {isFilled && <motion.polygon points={`16,76 ${line} 184,76`} fill={colour} initial={{ opacity: 0 }} animate={{ opacity: 0.3 }} />}
      <motion.polyline points={line} fill="none" stroke={colour} strokeWidth="2.5" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
      {points.map((p) => (
        <g key={p.name}>
          <circle cx={p.x} cy={p.y} r="3" fill={colour} />
          <text x={p.x} y={p.y - 6} textAnchor="middle" fontSize="7" fill="#334155" stroke="#fff" strokeWidth="2.5" paintOrder="stroke">{money(p.total)}</text>
          <text x={p.x} y="87" textAnchor="middle" fontSize="8" fill="#334155">{p.name}</text>
        </g>
      ))}
    </svg>
  );
};

/** For a handful of parts that make a whole. */
export const Donut = ({ rows, colours }: { rows: Rows; colours: string[] }) => {
  const whole = rows.reduce((total, row) => total + row.total, 0);
  const shares = rows.map((row) => (100 * row.total) / whole);
  return (
    <div className="flex items-center justify-center gap-4 min-h-36">
      <svg viewBox="0 0 42 42" className="w-28 shrink-0 -rotate-90" role="img" aria-label={describe(rows)}>
        {rows.map((row, i) => (
          <circle key={row.name} cx="21" cy="21" r="15.915" fill="none" stroke={colours[i % colours.length]} strokeWidth="7" strokeDasharray={`${shares[i]} ${100 - shares[i]}`} strokeDashoffset={-shares.slice(0, i).reduce((a, b) => a + b, 0)} />
        ))}
      </svg>
      <ul className="text-xs space-y-1.5">
        {rows.map((row, i) => <li key={row.name} className="flex items-start gap-1.5"><span className="size-3 mt-0.5 rounded-full shrink-0" style={{ background: colours[i % colours.length] }} /><span>{row.name}<span className="block">{money(row.total)}</span></span></li>)}
      </ul>
    </div>
  );
};
