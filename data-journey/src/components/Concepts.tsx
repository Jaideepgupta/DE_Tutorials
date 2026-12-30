"use client";

import React, { useRef } from "react";
import { BookOpen, X } from "lucide-react";
import { EXTRA_WORDS, LEVELS, type Word } from "../game/levels";

export const WordList = ({ words, className = "" }: { words: readonly Word[]; className?: string }) => (
  <dl className={className}>
    {words.map(({ term, full, meaning }) => (
      <div key={term} className="leading-snug">
        <dt className="inline font-semibold text-link">{term}</dt>
        <dd className="inline">{full && <span className="text-muted"> ({full})</span>}: {meaning}.</dd>
      </div>
    ))}
  </dl>
);

/** Every term in one line, one tap away from any stage. */
export const Concepts = () => {
  const dialog = useRef<HTMLDialogElement>(null);
  const groups = [...LEVELS.map(({ term, words }) => ({ title: term, words })), { title: "The whole pipeline", words: EXTRA_WORDS }];

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} aria-label="Concepts" className="flex items-center gap-2 bg-sub border border-edge rounded-lg px-2.5 py-1.5 text-sm font-medium hover:border-link">
        <BookOpen size={16} className="text-link" aria-hidden="true" /><span className="hidden sm:inline">Concepts</span>
      </button>
      <dialog ref={dialog} aria-label="Concepts" onClick={(event) => event.target === dialog.current && dialog.current.close()} className="m-auto w-[min(60rem,94vw)] max-h-[88dvh] rounded-2xl border border-edge bg-panel text-main backdrop:bg-black/70">
        <div className="sticky top-0 bg-panel border-b border-edge px-5 py-3 flex items-center justify-between">
          <h2 className="text-xl font-bold">Every concept in one line</h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className="p-1.5 rounded-lg hover:bg-sub"><X size={20} /></button>
        </div>
        <div className="p-5 md:columns-2 gap-10">
          {groups.map(({ title, words }) => (
            <section key={title} className="break-inside-avoid mb-6">
              <h3 className="font-semibold text-lg border-b border-edge pb-1 mb-2">{title}</h3>
              <WordList words={words} className="space-y-1.5" />
            </section>
          ))}
        </div>
      </dialog>
    </>
  );
};
