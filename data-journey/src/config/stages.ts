import type { Stage } from "../types";

export interface StageInfo {
  id: Stage;
  label: string;
  /** Where it sits in the data engineering lifecycle. */
  phase: string;
  color: string;
  title: string;
  why: string;
  eli5Title: string;
  eli5Why: string;
}

export const STAGES: StageInfo[] = [
  { id: "CAPTURE", label: "Capture", phase: "Generation", color: "purple", title: "Capture: something happens in the business", why: "Every pipeline starts with an event in an application. The app's database is built to save it safely, not to analyse it.", eli5Title: "Someone buys something!", eli5Why: "The shop writes down every sale so nobody forgets it." },
  { id: "INGEST", label: "Ingest", phase: "Ingestion", color: "pink", title: "Ingest: copy it out of the source", why: "Heavy reports would slow the app down, so we copy the data out. Networks fail halfway, and how you recover decides what you get.", eli5Title: "The delivery van", eli5Why: "A van carries copies of the receipts to our warehouse. Sometimes it breaks down and has to make the trip again." },
  { id: "STORE", label: "Store", phase: "Storage", color: "teal", title: "Store: keep the raw copy untouched", why: "If a cleaning rule turns out to be wrong, you need the original to start again. So Bronze keeps exactly what arrived, mistakes included.", eli5Title: "The big storage room", eli5Why: "We keep every box just as it arrived, even the messy ones, in case we need to check later." },
  { id: "CLEAN", label: "Clean", phase: "Transformation", color: "blue", title: "Clean: make it trustworthy", why: "Raw data has duplicates, mixed formats and missing values. Silver applies fixed rules that give the same result every time.", eli5Title: "The washing station", eli5Why: "We throw away extra copies, fix the spelling and set aside anything with a missing price." },
  { id: "MODEL", label: "Model", phase: "Transformation", color: "fuchsia", title: "Model: shape it for questions", why: "Clean rows still aren't easy to analyse. Gold reorganises them into facts and dimensions so any question is one short join away.", eli5Title: "Sorting into shelves", eli5Why: "We put the numbers in one place and the names in another, so finding answers is quick." },
  { id: "SERVE", label: "Serve", phase: "Serving", color: "yellow", title: "Serve: answer the business, and prove it", why: "A dashboard is only useful if people trust it. Show the number, how fresh it is, and how it ties back to the source.", eli5Title: "Showing the boss", eli5Why: "We show the total, and prove we didn't lose or invent anything." },
  { id: "CHANGE", label: "Change", phase: "The whole cycle again", color: "orange", title: "Change: the world doesn't stand still", why: "Orders get returned and customers move. The pipeline has to absorb changes without double counting or rewriting history.", eli5Title: "Oh no, they changed their mind!", eli5Why: "Someone returned a toy and someone moved house. Now our numbers need to change too." },
  { id: "ORCHESTRATE", label: "Orchestrate", phase: "Undercurrents", color: "emerald", title: "Orchestrate: run it every night without you", why: "You've clicked every step by hand. An orchestrator runs them in order, retries what fails, and stops bad data from reaching the dashboard.", eli5Title: "The robot helper", eli5Why: "A robot does every step for us each night, and calls us only if something goes wrong." },
];
