"use client";

import React from "react";
import type { Concept } from "../config/concepts";

export const ConceptList = ({ concepts }: { concepts: Concept[] }) => (
  <ul className="grid md:grid-cols-2 gap-3 items-start">
    {concepts.map((concept) => (
      <li key={concept.term}>
        <details className="border border-panel-border rounded-xl bg-sub-bg">
          <summary className="px-4 py-3 cursor-pointer text-text-main">
            <span className="font-semibold">{concept.term}</span>
            <span className="block text-sm text-text-muted mt-1">{concept.plain}</span>
          </summary>
          <div className="px-4 pb-4 text-sm text-text-main space-y-3">
            <p>{concept.detail}</p>
            <p className="text-text-muted"><strong className="text-text-main">Think about it: </strong>{concept.question}</p>
          </div>
        </details>
      </li>
    ))}
  </ul>
);
