"use client";

import React, { useRef, useState } from "react";
import { BookOpen, X } from "lucide-react";
import { CONCEPTS } from "../config/concepts";
import { STAGES } from "../config/stages";
import { useJourney } from "../context/JourneyContext";
import { ConceptList } from "./ConceptList";

const TOTAL = Object.values(CONCEPTS).flat().length;

/** Every concept in the app, searchable, grouped by the stage that teaches it. */
export const ConceptIndex = () => {
  const { setStage } = useJourney();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");

  const words = query.trim().toLowerCase();
  const groups = STAGES.map((stage) => ({
    stage,
    concepts: CONCEPTS[stage.id].filter((c) =>
      [c.term, c.plain, c.detail].join(" ").toLowerCase().includes(words)
    ),
  })).filter((group) => group.concepts.length > 0);

  return (
    <>
      <button
        id="concept-index"
        type="button"
        aria-label={`All ${TOTAL} concepts`}
        onClick={() => dialog.current?.showModal()}
        className="flex items-center gap-2 bg-sub-bg hover:border-text-muted text-text-main px-3 py-1.5 rounded-lg border border-panel-border transition-colors text-sm font-medium"
      >
        <BookOpen size={16} className="text-blue-400" aria-hidden="true" />
        <span className="hidden sm:inline">{TOTAL} concepts</span>
      </button>

      <dialog
        ref={dialog}
        aria-label="All concepts"
        className="m-auto w-[min(60rem,calc(100vw-1.5rem))] h-[85vh] rounded-2xl border border-panel-border bg-page-bg text-text-main p-0 backdrop:bg-black/60"
      >
        <div className="sticky top-0 z-10 bg-panel-bg border-b border-panel-border p-4 flex items-center gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search, for example: SCD, Kafka, partition"
            aria-label="Search concepts"
            className="flex-1 min-w-0 bg-sub-bg border border-panel-border rounded-lg px-4 py-2 text-text-main"
          />
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()} className="p-2 rounded-lg hover:bg-sub-bg">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="p-4 sm:p-6 space-y-8">
          {groups.length === 0 && <p className="text-text-muted">No concept matches &ldquo;{query}&rdquo;.</p>}
          {groups.map(({ stage, concepts }) => (
            <section key={stage.id}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold">{stage.label}</h2>
                <button
                  type="button"
                  className="text-sm text-blue-500 hover:underline"
                  onClick={() => { setStage(stage.id); dialog.current?.close(); }}
                >
                  See it in action
                </button>
              </div>
              <ConceptList concepts={concepts} />
            </section>
          ))}
        </div>
      </dialog>
    </>
  );
};
