"use client";

import React from "react";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { useJourney } from "../context/JourneyContext";
import { reconcile } from "../lib/pipeline";
import { rupees } from "../lib/format";
import { DataTable, Panel } from "./ui";

const STATUS = {
  RECONCILED: { label: "Reconciled", Icon: CheckCircle2, className: "text-emerald-500" },
  PENDING: { label: "Source has changed since the last run", Icon: Clock, className: "text-amber-500" },
  MISMATCH: { label: "Does not reconcile", Icon: XCircle, className: "text-red-500" },
} as const;

export const ReconciliationPanel = () => {
  const { journey, isEli5Mode } = useJourney();
  const result = reconcile(journey.orders, journey.silver, journey.gold);
  const { label, Icon, className } = STATUS[result.status];
  const lines = [
    { name: isEli5Mode ? "Everything we sold" : "Source app", ...result.source },
    { name: isEli5Mode ? "Counted on the dashboard" : "Published in Gold", ...result.published },
    { name: isEli5Mode ? "Set aside: price missing" : "Quarantined in Silver", ...result.quarantined },
    ...(result.status === "PENDING" ? [{ name: isEli5Mode ? "Waiting for the next run" : "Not processed yet", ...result.pending }] : []),
    { name: isEli5Mode ? "Left unexplained" : "Difference", ...result.difference },
  ];

  return (
    <Panel
      title={isEli5Mode ? "Did we lose anything?" : "Source-to-Gold reconciliation"}
      subtitle="Every order is either published, quarantined or waiting. Nothing may be left unexplained."
      action={<span role="status" className={`flex items-center gap-2 text-sm font-semibold ${className}`}><Icon size={18} aria-hidden="true" />{label}</span>}
    >
      <DataTable
        caption="Source to Gold reconciliation"
        headers={["Where", "Rows", "Net revenue"]}
        rows={lines.map((line) => ({ key: line.name, cells: [line.name, line.rows, rupees(line.total)] }))}
      />
    </Panel>
  );
};
