"use client";

import React, { useSyncExternalStore } from "react";
import type { Stage } from "../types";
import { useJourney } from "../context/JourneyContext";
import { ConceptIndex } from "../components/ConceptIndex";
import { OrderTracker } from "../components/OrderTracker";
import { PipelineMap } from "../components/PipelineMap";
import { StageShell } from "../components/StageShell";
import { TourGuideButton } from "../components/TourGuideButton";
import { CaptureStage } from "../components/stages/CaptureStage";
import { ChangeStage } from "../components/stages/ChangeStage";
import { CleanStage } from "../components/stages/CleanStage";
import { IngestStage } from "../components/stages/IngestStage";
import { ModelStage } from "../components/stages/ModelStage";
import { OrchestrateStage } from "../components/stages/OrchestrateStage";
import { ServeStage } from "../components/stages/ServeStage";
import { StoreStage } from "../components/stages/StoreStage";

const STAGE_VIEWS: Record<Stage, React.ComponentType> = {
  CAPTURE: CaptureStage,
  INGEST: IngestStage,
  STORE: StoreStage,
  CLEAN: CleanStage,
  MODEL: ModelStage,
  SERVE: ServeStage,
  CHANGE: ChangeStage,
  ORCHESTRATE: OrchestrateStage,
};

const noSubscription = () => () => {};

export default function Home() {
  const { stage, isEli5Mode, setIsEli5Mode } = useJourney();
  // False while server rendering and hydrating, true afterwards.
  const mounted = useSyncExternalStore(noSubscription, () => true, () => false);

  if (!mounted) {
    return <main className="h-dvh bg-[#0f172a]" />; // Matches the dark theme to prevent a flash
  }

  const StageView = STAGE_VIEWS[stage];

  return (
    <div className={`h-dvh flex flex-col overflow-hidden transition-colors duration-700 bg-page-bg text-text-main ${isEli5Mode ? "eli5-theme" : ""}`}>
      <header className="bg-panel-bg border-b border-panel-border px-3 sm:px-6 py-2 flex items-center justify-between gap-2 z-50">
        <span className="font-bold tracking-tight whitespace-nowrap text-lg sm:text-2xl">Data Journey</span>
        <div className="flex items-center gap-2 shrink-0">
          <ConceptIndex />
          <TourGuideButton />
          <div id="eli5-toggle" className="flex items-center gap-2 bg-sub-bg px-3 py-1.5 rounded-lg border border-panel-border">
            <button
              type="button"
              onClick={() => setIsEli5Mode(!isEli5Mode)}
              role="switch"
              aria-checked={isEli5Mode}
              aria-label="Explain simply"
              className={`w-10 h-5 rounded-full p-1 transition-colors ${isEli5Mode ? "bg-purple-500" : "bg-slate-600"}`}
            >
              <span className={`block bg-white w-3 h-3 rounded-full transition-transform duration-300 ${isEli5Mode ? "translate-x-5" : ""}`} />
            </button>
            <span className="text-xs text-text-muted" aria-hidden="true">ELI5</span>
          </div>
        </div>
      </header>
      <PipelineMap />
      <div className="flex-1 flex min-h-0">
        {/* Keyed so each stage opens at the top. */}
        <main key={stage} className="flex-1 min-w-0 overflow-y-auto px-3 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <StageShell><StageView /></StageShell>
          </div>
        </main>
        <OrderTracker />
      </div>
    </div>
  );
}
