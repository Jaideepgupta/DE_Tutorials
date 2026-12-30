"use client";

import React from "react";
import type { Stage } from "../types";
import { STAGES } from "../config/stages";
import { useJourney } from "../context/JourneyContext";
import { Panel } from "./ui";

const TOOLS: Record<Stage, string[]> = {
  CAPTURE: ["PostgreSQL", "Salesforce", "App events"],
  INGEST: ["Debezium", "Kafka", "Fivetran", "Airbyte"],
  STORE: ["S3 or ADLS", "Iceberg", "Delta Lake"],
  CLEAN: ["dbt", "Spark", "Great Expectations"],
  MODEL: ["Snowflake", "Databricks", "BigQuery"],
  SERVE: ["Tableau", "Power BI", "ML models", "AI agents"],
  CHANGE: ["MERGE", "dbt snapshots"],
  ORCHESTRATE: ["Airflow", "Dagster", "GitHub Actions"],
};

const UNDERCURRENTS = ["Security", "Data management", "DataOps", "Data architecture", "Orchestration", "Software engineering"];

/** The whole journey again, with the tools a team would really use. */
export const ToolMap = () => {
  const { setStage } = useJourney();
  return (
    <Panel title="The same journey with real tools" subtitle="You don't need all of them. Pick one or two for each job, and choose ones you can replace later.">
      <ol className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {STAGES.map((stage) => (
          <li key={stage.id}>
            <button type="button" onClick={() => setStage(stage.id)} className="w-full h-full text-left p-3 rounded-xl border border-panel-border bg-sub-bg hover:border-blue-500 transition-colors">
              <span className="block text-sm font-semibold text-text-main">{stage.label}</span>
              <span className="block text-xs text-text-muted mt-1">{TOOLS[stage.id].join(", ")}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-3 p-3 rounded-xl border border-dashed border-panel-border">
        <p className="text-xs text-text-muted"><strong className="text-text-main">Underneath every stage: </strong>{UNDERCURRENTS.join(", ")}.</p>
      </div>
    </Panel>
  );
};
