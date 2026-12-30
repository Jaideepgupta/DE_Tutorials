import { describe, expect, it } from "vitest";
import type { OrderDraft } from "../types";
import { emptyJourney, journeyReducer, type Journey, type JourneyAction } from "./journey";
import { getBronzeRows, MACHINES, reconcile, revenueBy, runQualityTests, standardizeDate, standardizeName, sumBy } from "./pipeline";

const CITIES = ["Delhi", "Pune"];
const draft = (customer: string, price: number, exportedPrice: number | null = price, eventTime = "2026-12-20T10:00:00.000Z"): OrderDraft => ({
  customer, type: "Website", product: "Doll", price, eventTime,
  exported: { customer: customer.toUpperCase(), price: exportedPrice, date: "20-12-2026" },
});
const play = (state: Journey, ...actions: JourneyAction[]) => actions.reduce(journeyReducer, state);
const add = (...drafts: OrderDraft[]): JourneyAction => ({ type: "ADD_ORDERS", drafts, cities: CITIES });
const run = (dropsConnection = false): JourneyAction => ({ type: "RUN_PIPELINE", dropsConnection });
const start = () => emptyJourney("ECOMMERCE");
const check = (s: Journey) => reconcile(s.orders, s.silver, s.gold);
const revenue = (s: Journey) => sumBy(s.gold!.facts, (f) => f.amount);

describe("ingest", () => {
  it("leaves duplicates in Bronze when a dropped load is retried, and Silver removes them", () => {
    const s = play(start(), add(draft("Jai", 100), draft("Amit", 200), draft("Sara", 300)), run(true));
    expect(getBronzeRows(s.loads)).toHaveLength(5);
    expect(new Set(getBronzeRows(s.loads)).size).toBe(5);
    expect(s.loads.map((l) => l.status)).toEqual(["PARTIAL", "COMPLETE"]);
    expect(s.silver!.duplicatesRemoved).toBe(2);
    expect(revenue(s)).toBe(600);
  });

  it("reads only new rows incrementally, and everything again in full mode", () => {
    const loaded = play(start(), add(draft("Jai", 100)), { type: "INGEST", mode: "INCREMENTAL", dropsConnection: false }, add(draft("Amit", 200)));
    const next = (mode: "FULL" | "INCREMENTAL") =>
      play(loaded, { type: "INGEST", mode, dropsConnection: false }).loads.at(-1)!.rows.length;
    expect(next("INCREMENTAL")).toBe(1);
    expect(next("FULL")).toBe(2);
  });
});

describe("clean", () => {
  it("standardises names and dates", () => {
    expect(standardizeName("JOHN doe")).toBe("John Doe");
    expect(standardizeDate("05-12-2026")).toBe("2026-12-05");
  });

  it("quarantines a NULL price instead of filling it", () => {
    const s = play(start(), add(draft("Jai", 100), draft("Amit", 7267, null)), run());
    expect(s.silver!.quarantined.map((q) => q.reason)).toEqual(["Price is NULL"]);
    expect(check(s)).toMatchObject({
      source: { rows: 2, total: 7367 }, published: { rows: 1, total: 100 },
      quarantined: { rows: 1, total: 7267 }, difference: { rows: 0, total: 0 }, status: "RECONCILED",
    });
  });

  it("publishes Silver only after every machine has run", () => {
    const landed = play(start(), add(draft("Jai", 100)), { type: "INGEST", mode: "FULL", dropsConnection: true });
    const some = play(landed, { type: "RUN_MACHINE", machine: "DEDUPE" });
    expect(some.silver).toBeNull();
    const all = MACHINES.reduce((s, machine) => journeyReducer(s, { type: "RUN_MACHINE", machine }), landed);
    expect(all.silver!.rows).toHaveLength(1);
  });
});

describe("change", () => {
  it("applies a return once, as an update rather than a second row", () => {
    const before = play(start(), add(draft("Jai", 500), draft("Amit", 200)), run());
    const returned = play(before, { type: "RETURN_ORDER", orderId: before.orders[0].id });
    expect(check(returned)).toMatchObject({ status: "PENDING", pending: { rows: 0, total: -500 } });
    const after = play(returned, run());
    expect(after.gold!.facts).toHaveLength(2);
    expect(revenue(after)).toBe(200);
    expect(check(after).status).toBe("RECONCILED");
  });

  it("keeps old orders in the old city after a customer moves (SCD Type 2)", () => {
    const s = play(
      start(),
      add(draft("Jai", 500)),
      { type: "MOVE_CUSTOMER", customerId: "C-101", city: "Goa", movedAt: "2026-12-25T00:00:00.000Z" },
      add(draft("Jai", 300, 300, "2026-12-26T00:00:00.000Z"), draft("Jai", 50, 50, "2026-12-21T00:00:00.000Z")),
      run()
    );
    expect(revenueBy(s.gold!, "city")).toEqual([{ name: "Delhi", total: 550 }, { name: "Goa", total: 300 }]);
    expect(s.gold!.dimCustomer.map((d) => d.isCurrent)).toEqual([false, true]);
  });
});

describe("whole pipeline", () => {
  it("is idempotent: running again changes nothing", () => {
    const once = play(start(), add(draft("Jai", 500), draft("Amit", 200, null)), run(true));
    const twice = play(once, run(true), run());
    expect(twice.gold).toEqual(once.gold);
    expect(twice.loads).toEqual(once.loads);
  });

  it("passes its quality tests and flags facts that never existed in the source", () => {
    const s = play(start(), add(draft("Jai", 500)), run());
    expect(runQualityTests(s.silver!, s.gold!).every((t) => t.passed)).toBe(true);
    const gold = { ...s.gold!, facts: [...s.gold!.facts, { ...s.gold!.facts[0], orderId: "M-1" }] };
    expect(reconcile(s.orders, s.silver, gold).status).toBe("MISMATCH");
    expect(runQualityTests({ ...s.silver!, rows: [...s.silver!.rows, ...s.silver!.rows] }, gold)[0].passed).toBe(false);
  });

  it("gives every order a unique id", () => {
    const s = play(start(), add(...Array.from({ length: 200 }, () => draft("Jai", 1))));
    expect(new Set(s.orders.map((o) => o.id)).size).toBe(200);
  });
});
