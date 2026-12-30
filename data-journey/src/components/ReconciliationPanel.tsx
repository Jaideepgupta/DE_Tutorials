"use client";

import React from "react";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import type { Reconciliation } from "../lib/pipeline";

const STATUS = {
  RECONCILED: { label: "Reconciled", Icon: CheckCircle2, className: "text-emerald-500" },
  PENDING: { label: "Rows waiting for Silver", Icon: Clock, className: "text-amber-500" },
  MISMATCH: { label: "Does not reconcile", Icon: XCircle, className: "text-red-500" },
} as const;

interface ReconciliationPanelProps {
  result: Reconciliation;
  isEli5Mode: boolean;
}

export const ReconciliationPanel = ({ result, isEli5Mode }: ReconciliationPanelProps) => {
  const { label, Icon, className } = STATUS[result.status];
  const lines = [
    { name: isEli5Mode ? "Everything we sold" : "Source (OLTP)", ...result.source },
    { name: isEli5Mode ? "Counted on the dashboard" : "Published to Gold", ...result.published },
    { name: isEli5Mode ? "Set aside: price missing" : "Quarantined in Silver", ...result.quarantined },
    ...(result.pending.rows > 0
      ? [{ name: isEli5Mode ? "Not cleaned yet" : "Pending Silver", ...result.pending }]
      : []),
    { name: isEli5Mode ? "Left unexplained" : "Difference", ...result.difference },
  ];

  return (
    <section
      aria-label="Source to Gold reconciliation"
      className={`mb-8 bg-sub-bg p-6 border border-panel-border ${isEli5Mode ? "rounded-3xl" : "rounded-xl"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 className="font-semibold text-text-main">
          {isEli5Mode ? "Did we lose anything?" : "Source-to-Gold reconciliation"}
        </h3>
        <span className={`flex items-center gap-2 text-sm font-semibold ${className}`}>
          <Icon size={18} aria-hidden="true" />
          {label}
        </span>
      </div>
      <table className="w-full text-sm text-text-main">
        <thead className="text-xs text-text-muted uppercase">
          <tr>
            <th className="py-2 text-left">Layer</th>
            <th className="py-2 text-right">Rows</th>
            <th className="py-2 text-right">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-panel-border">
          {lines.map((line) => (
            <tr key={line.name} className="last:font-semibold">
              <td className="py-2">{line.name}</td>
              <td className="py-2 text-right tabular-nums">{line.rows}</td>
              <td className="py-2 text-right tabular-nums">₹{line.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};
