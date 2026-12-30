"use client";

import React, { useState } from "react";
import { Choice, Panel } from "./ui";

const NEEDS = {
  DAY: { label: "By tomorrow morning", method: "Batch", example: "A daily sales report", how: "One load each night. It is the cheapest option and the easiest to fix and rerun.", tools: "Airflow with SQL or Spark" },
  MINUTES: { label: "Within a few minutes", method: "Micro-batch", example: "Stock levels in a warehouse", how: "Small loads every few minutes. Close to live, without running all the time.", tools: "Spark Structured Streaming, Snowpipe" },
  SECONDS: { label: "Within seconds", method: "Streaming", example: "Blocking a fraudulent payment", how: "Each event is handled as it arrives. It runs day and night, and has to cope with late and out-of-order events.", tools: "Kafka with Flink" },
} as const;
type Need = keyof typeof NEEDS;

export const FreshnessPicker = () => {
  const [need, setNeed] = useState<Need>("DAY");
  const choice = NEEDS[need];
  return (
    <Panel
      title="Batch or streaming?"
      subtitle="Start from the decision someone has to make: how soon do they need the answer?"
      action={<Choice label="How soon is the answer needed" value={need} onChange={setNeed} options={(Object.keys(NEEDS) as Need[]).map((value) => ({ value, label: NEEDS[value].label }))} />}
    >
      <div role="status" className="text-sm text-text-muted space-y-1">
        <p className="text-lg font-semibold text-text-main">{choice.method}</p>
        <p>{choice.how}</p>
        <p><strong className="text-text-main">Example:</strong> {choice.example}</p>
        <p><strong className="text-text-main">Common tools:</strong> {choice.tools}</p>
      </div>
    </Panel>
  );
};
