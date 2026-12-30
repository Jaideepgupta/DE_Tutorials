import React from "react";
import type { WorldId } from "../game/worlds";

const INK = "#1c2452";
const PANE = "#fff4c2";

const Panes = ({ x, y, cols, rows, gap = 24 }: { x: number; y: number; cols: number; rows: number; gap?: number }) => (
  <>
    {Array.from({ length: cols * rows }, (_, i) => (
      <rect key={i} x={x + (i % cols) * gap} y={y + Math.floor(i / cols) * gap} width="14" height="15" rx="2" fill={PANE} stroke={INK} strokeWidth="3" />
    ))}
  </>
);

const Door = ({ x, y }: { x: number; y: number }) => <rect x={x} y={y} width="22" height={150 - y} rx="3" fill={INK} />;

const BUILDINGS: Record<WorldId, React.ReactNode> = {
  hospital: (
    <>
      <rect x="28" y="48" width="104" height="102" rx="6" fill="#fff" stroke={INK} strokeWidth="4" />
      <rect x="54" y="14" width="52" height="46" rx="6" fill="#f0604c" stroke={INK} strokeWidth="4" />
      <path d="M80 24v26M67 37h26" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      <Panes x={40} y={72} cols={2} rows={2} /><Panes x={98} y={72} cols={1} rows={2} />
      <Door x={74} y={122} />
    </>
  ),
  realEstate: (
    <>
      <rect x="84" y="22" width="50" height="128" rx="5" fill="#7fa8f5" stroke={INK} strokeWidth="4" />
      <Panes x={92} y={34} cols={2} rows={4} gap={21} />
      <rect x="24" y="82" width="66" height="68" rx="4" fill="#ffd76a" stroke={INK} strokeWidth="4" />
      <path d="M14 86 57 46l43 40z" fill="#f0604c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <Panes x={34} y={96} cols={1} rows={1} /><Door x={58} y={112} />
    </>
  ),
  manufacturing: (
    <>
      <rect x="104" y="22" width="20" height="70" fill="#f0604c" stroke={INK} strokeWidth="4" />
      <circle cx="122" cy="13" r="8" fill="#fff" stroke={INK} strokeWidth="3" /><circle cx="137" cy="9" r="6" fill="#fff" stroke={INK} strokeWidth="3" />
      <path d="M20 150V74l36 22V74l36 22V74l44 22v54z" fill="#57c5b6" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <Panes x={32} y={108} cols={2} rows={1} /><Panes x={112} y={108} cols={1} rows={1} />
      <Door x={80} y={116} />
    </>
  ),
  wealth: (
    <>
      <path d="M14 62 80 20l66 42z" fill="#ffc42e" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <circle cx="80" cy="46" r="9" fill="#fff" stroke={INK} strokeWidth="3" />
      <rect x="22" y="62" width="116" height="76" fill="#efe8ff" stroke={INK} strokeWidth="4" />
      {[34, 58, 90, 114].map((x) => <rect key={x} x={x} y="66" width="13" height="68" fill="#fff" stroke={INK} strokeWidth="3" />)}
      <rect x="74" y="96" width="13" height="40" fill={INK} />
      <rect x="12" y="136" width="136" height="14" rx="3" fill="#b9a7ee" stroke={INK} strokeWidth="4" />
    </>
  ),
};

export const Building = ({ id, className }: { id: WorldId; className?: string }) => (
  <svg viewBox="0 0 160 152" className={className} aria-hidden="true">{BUILDINGS[id]}</svg>
);

/** The CRM building: a house full of faces. */
export const CrmHouse = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 160 112" className={className} aria-hidden="true">
    <rect x="22" y="46" width="116" height="64" rx="5" fill="#ff9c8c" stroke={INK} strokeWidth="4" />
    <path d="M10 50 80 8l70 42z" fill="#d9412c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    {[46, 80, 114].map((x, i) => (
      <g key={x}>
        <rect x={x - 14} y="60" width="28" height="32" rx="5" fill={PANE} stroke={INK} strokeWidth="3" />
        <circle cx={x} cy="75" r="8" fill={["#c98a5b", "#8d5a3a", "#e0aa7e"][i]} stroke={INK} strokeWidth="2.5" />
        <path d={`M${x - 11} 91a11 8 0 0 1 22 0`} fill="#fff" stroke={INK} strokeWidth="2.5" />
      </g>
    ))}
  </svg>
);

/** The ERP building: a store of coins and boxes. */
export const ErpStore = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 160 112" className={className} aria-hidden="true">
    <rect x="14" y="28" width="132" height="82" rx="5" fill="#7fd6ca" stroke={INK} strokeWidth="4" />
    <rect x="8" y="14" width="144" height="20" rx="5" fill="#08796f" stroke={INK} strokeWidth="4" />
    {[0, 1, 2].map((i) => <ellipse key={i} cx="48" cy={94 - i * 11} rx="20" ry="8" fill="#ffc42e" stroke={INK} strokeWidth="3" />)}
    <path d="M42 68h12M42 73h12M48 68c8 0 8 8 0 8l7 6" stroke={INK} strokeWidth="0" fill="none" />
    {[[84, 74], [112, 74], [98, 48]].map(([x, y]) => (
      <g key={`${x}${y}`}>
        <rect x={x} y={y} width="26" height="26" rx="3" fill="#e0a668" stroke={INK} strokeWidth="3" />
        <path d={`M${x + 13} ${y}v10`} stroke={INK} strokeWidth="4" />
      </g>
    ))}
  </svg>
);

export const TruckCab = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 70 80" className={className} aria-hidden="true">
    <path d="M4 8h34l24 28v34H4z" fill="#2f50e6" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    <path d="M14 18h20l15 18H14z" fill="#d9edff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="36" cy="68" r="10" fill={INK} /><circle cx="36" cy="68" r="4" fill="#fff" />
  </svg>
);
