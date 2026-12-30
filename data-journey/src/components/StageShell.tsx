"use client";

import React from "react";
import { ArrowRight, HelpCircle } from "lucide-react";
import { STAGES } from "../config/stages";
import { CONCEPTS } from "../config/concepts";
import { useJourney } from "../context/JourneyContext";
import { ConceptList } from "./ConceptList";
import { Button, Panel } from "./ui";

/** The frame around every stage: why it exists, the activity, its concepts, and what comes next. */
export const StageShell = ({ children }: { children: React.ReactNode }) => {
  const { stage, setStage, isEli5Mode } = useJourney();
  const index = STAGES.findIndex((s) => s.id === stage);
  const info = STAGES[index];
  // After the last stage the loop starts again: new events keep arriving.
  const next = STAGES[(index + 1) % STAGES.length];

  return (
    <div className="space-y-6 py-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <p className="text-xs uppercase tracking-wider font-semibold text-text-muted">Stage {index + 1} of {STAGES.length} <span aria-hidden="true">/</span> {info.phase}</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-text-main mt-1">{isEli5Mode ? info.eli5Title : info.title}</h1>
        <p className="flex items-start gap-2 mt-2 text-text-muted max-w-3xl">
          <HelpCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
          {isEli5Mode ? info.eli5Why : info.why}
        </p>
      </header>

      {children}

      <Panel title={isEli5Mode ? "New words you just used" : "Concepts at this stage"} subtitle="Open one for the definition, the trade-off and a typical interview question.">
        <ConceptList concepts={CONCEPTS[stage]} />
      </Panel>

      <div className="flex justify-end pb-20 xl:pb-6">
        <Button onClick={() => setStage(next.id)} className="flex items-center gap-2">
          {index === STAGES.length - 1 ? "Back to Capture: new orders arrive" : `Next: ${next.label}`}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
};
