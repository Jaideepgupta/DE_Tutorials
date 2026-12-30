import React from "react";
import { money, type BronzeRow } from "../game/rules";
import { Block } from "./kit";

interface BillRowProps {
  row: BronzeRow;
  /** Show the tidied name and date. */
  isFixed?: boolean;
}

/** One bill, drawn the same way in Bronze and in Silver. */
export const BillRow = ({ row, isFixed = false }: BillRowProps) => (
  <span className="grid grid-cols-[1.75rem_1fr_1.1fr_auto] sm:grid-cols-[2rem_1fr_1fr_4.5rem_5.5rem] items-center gap-2 font-semibold text-left">
    <span className="text-muted" aria-label={`Number ${row.id}`}>#{row.id}</span>
    <span className="flex items-center gap-2 min-w-0"><Block piece="who" size={28} />{isFixed ? row.cleanWho : row.who}</span>
    <span>{row.what}<span className="block sm:hidden text-sm text-muted">{isFixed ? row.cleanDate : row.date}</span></span>
    <span className="hidden sm:block">{isFixed ? row.cleanDate : row.date}</span>
    <span className={`text-right ${row.amount === null ? "text-bad" : ""}`}>{row.amount === null ? "???" : money(row.amount)}</span>
  </span>
);
