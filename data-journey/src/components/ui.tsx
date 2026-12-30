"use client";

import React from "react";
import type { Stage } from "../types";
import { STAGES } from "../config/stages";
import { useJourney } from "../context/JourneyContext";

interface PanelProps {
  title?: string;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export const Panel = ({ title, subtitle, action, className = "", children }: PanelProps) => {
  const { isEli5Mode } = useJourney();
  return (
    <section className={`bg-panel-bg p-4 sm:p-6 border border-panel-border shadow-xl min-w-0 ${isEli5Mode ? "rounded-3xl" : "rounded-2xl"} ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            {title && <h2 className="text-lg font-semibold text-text-main">{title}</h2>}
            {subtitle && <p className="text-sm text-text-muted mt-1">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
};

const BUTTON_STYLES = {
  primary: "bg-blue-600 hover:bg-blue-500 text-white border-transparent",
  secondary: "bg-sub-bg hover:border-text-muted text-text-main border-panel-border",
} as const;

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof BUTTON_STYLES;
}

export const Button = ({ variant = "primary", className = "", ...props }: ButtonProps) => (
  <button
    type="button"
    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${BUTTON_STYLES[variant]} ${className}`}
    {...props}
  />
);

interface ChoiceProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
}

export const Choice = <T extends string>({ label, value, options, onChange, disabled }: ChoiceProps<T>) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-1 p-1 bg-sub-bg border border-panel-border rounded-lg">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        disabled={disabled}
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors disabled:cursor-not-allowed ${
          value === option.value ? "bg-blue-600 text-white" : "text-text-muted hover:text-text-main"
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

interface DataTableProps {
  headers: string[];
  rows: { key: string; cells: React.ReactNode[]; tone?: "warn" | "bad" | "good" }[];
  caption: string;
  maxHeight?: string;
}

const ROW_TONES = {
  warn: "bg-amber-500/10",
  bad: "bg-red-500/10",
  good: "bg-emerald-500/10",
} as const;

export const DataTable = ({ headers, rows, caption, maxHeight = "max-h-96" }: DataTableProps) => (
  <div className={`overflow-auto border border-panel-border bg-sub-bg rounded-xl ${maxHeight}`}>
    <table className="w-full text-sm text-left text-text-main">
      <caption className="sr-only">{caption}</caption>
      <thead className="text-xs text-text-muted uppercase bg-panel-bg sticky top-0">
        <tr>{headers.map((header) => <th key={header} className="px-3 py-2 whitespace-nowrap">{header}</th>)}</tr>
      </thead>
      <tbody className="divide-y divide-panel-border">
        {rows.map((row) => (
          <tr key={row.key} className={row.tone ? ROW_TONES[row.tone] : ""}>
            {row.cells.map((cell, i) => <td key={headers[i]} className="px-3 py-2 whitespace-nowrap">{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** Shown when a stage has nothing to work on yet, instead of placeholder data. */
export const NotReady = ({ message, goTo }: { message: string; goTo: Stage }) => {
  const { setStage } = useJourney();
  const label = STAGES.find((s) => s.id === goTo)?.label;
  return (
    <div className="text-center text-text-muted py-10 px-6 border-2 border-dashed border-panel-border rounded-xl">
      <p>{message}</p>
      <Button className="mt-4" onClick={() => setStage(goTo)}>Go to {label}</Button>
    </div>
  );
};

export const Code = ({ title, children }: { title: string; children: string }) => (
  <details className="mt-4 border border-panel-border rounded-xl bg-sub-bg">
    <summary className="px-4 py-3 text-sm font-medium text-text-main cursor-pointer">{title}</summary>
    <pre className="px-4 pb-4 text-xs leading-relaxed text-text-main overflow-x-auto"><code>{children}</code></pre>
  </details>
);
