import { describe, expect, it } from "vitest";
import { planRun } from "./dag";

describe("planRun", () => {
  it("finishes every task when healthy, and after a recoverable network fault", () => {
    for (const scenario of ["HEALTHY", "NETWORK"] as const) {
      expect(new Set(Object.values(planRun(scenario).at(-1)!))).toEqual(new Set(["success"]));
    }
    expect(planRun("NETWORK").some((frame) => frame.ingest === "retrying")).toBe(true);
  });

  it("skips everything downstream when the schema check fails", () => {
    expect(planRun("SCHEMA").at(-1)).toEqual({
      check_source: "failed", ingest: "skipped", clean: "skipped", model: "skipped", test: "skipped", refresh: "skipped",
    });
  });
});
