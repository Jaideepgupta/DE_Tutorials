/** The nightly run as an orchestrator sees it. Pure data, so the failure rules can be tested. */

export const TASKS = [
  { id: "check_source", name: "Check source", does: "Are the expected columns there?" },
  { id: "ingest", name: "Ingest", does: "Copy new and changed rows" },
  { id: "clean", name: "Clean", does: "Build Silver" },
  { id: "model", name: "Model", does: "Build Gold" },
  { id: "test", name: "Test", does: "Run the data quality tests" },
  { id: "refresh", name: "Refresh", does: "Publish to the dashboard" },
] as const;

export type TaskId = (typeof TASKS)[number]["id"];
export type TaskStatus = "waiting" | "running" | "retrying" | "success" | "failed" | "skipped";
export type Scenario = "HEALTHY" | "NETWORK" | "SCHEMA";
export type Frame = Record<TaskId, TaskStatus>;

/** Network faults are temporary, so a retry helps. A renamed column is not, so it can't. */
const FAULTS: Record<Scenario, { task: TaskId; isRecoverable: boolean } | null> = {
  HEALTHY: null,
  NETWORK: { task: "ingest", isRecoverable: true },
  SCHEMA: { task: "check_source", isRecoverable: false },
};

/** Every state the run passes through, in order. */
export const planRun = (scenario: Scenario): Frame[] => {
  const fault = FAULTS[scenario];
  let frame = Object.fromEntries(TASKS.map((task) => [task.id, "waiting"])) as Frame;
  const frames: Frame[] = [];
  const record = (id: TaskId, status: TaskStatus) => {
    frame = { ...frame, [id]: status };
    frames.push(frame);
  };

  for (const [i, task] of TASKS.entries()) {
    record(task.id, "running");
    if (fault?.task === task.id) {
      record(task.id, "retrying");
      if (!fault.isRecoverable) {
        const downstream = TASKS.slice(i + 1).map((t) => [t.id, "skipped"]);
        frames.push({ ...frame, [task.id]: "failed", ...Object.fromEntries(downstream) });
        return frames;
      }
    }
    record(task.id, "success");
  }
  return frames;
};
