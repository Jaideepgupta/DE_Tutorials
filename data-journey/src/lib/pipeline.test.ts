import { describe, expect, it } from "vitest";
import type { Order } from "../types";
import { applySilver, getPublishedRows, hasValidPrice, reconcile, SILVER_MACHINES } from "./pipeline";

const makeOrder = (id: string, price: number, rawPrice: number | string | null = price): Order => ({
  id,
  customer: "Rahul",
  type: "Toys",
  product: "Toy Car",
  price,
  date: "2026-12-30T06:00:00.000Z",
  stage: "CREATE",
  rawVersion: { id, customer: "RAHUL", type: "Toys", product: "Toy Car", price: rawPrice, date: "30-12-2026" },
  cleanVersion: null,
  quarantineReason: null,
  issuesFixed: [],
});

const clean = (orders: Order[]) => orders.map((o) => applySilver(o, SILVER_MACHINES));

describe("applySilver", () => {
  it("standardises the name and date and keeps the price", () => {
    expect(applySilver(makeOrder("A", 700), SILVER_MACHINES).cleanVersion).toMatchObject({
      customer: "Rahul",
      price: 700,
      date: "30/12/2026",
    });
  });

  it("quarantines a NULL price instead of filling it", () => {
    const result = applySilver(makeOrder("A", 7267, null), SILVER_MACHINES);
    expect(result.cleanVersion).toBeNull();
    expect(result.quarantineReason).toBe("Price is NULL");
  });

  it("publishes nothing until every machine has run, and undoing one unpublishes", () => {
    const done = applySilver(makeOrder("A", 700), SILVER_MACHINES);
    const undone = applySilver(done, ["DEDUPE", "FORMAT"]);
    expect(undone.cleanVersion).toBeNull();
    expect(undone.quarantineReason).toBeNull();
  });
});

describe("hasValidPrice", () => {
  it.each([
    [0, true],
    ["500", true],
    [null, false],
    ["", false],
    ["abc", false],
  ])("%j -> %s", (price, expected) => {
    expect(hasValidPrice(makeOrder("A", 1, price).rawVersion!)).toBe(expected);
  });
});

describe("reconcile", () => {
  it("accounts for every source row as published or quarantined", () => {
    const result = reconcile(clean([makeOrder("A", 1000), makeOrder("B", 7267, null), makeOrder("C", 250)]));
    expect(result.source).toEqual({ rows: 3, total: 8517 });
    expect(result.published).toEqual({ rows: 2, total: 1250 });
    expect(result.quarantined).toEqual({ rows: 1, total: 7267 });
    expect(result.status).toBe("RECONCILED");
  });

  it("reports rows added after Silver ran as pending", () => {
    const result = reconcile([...clean([makeOrder("A", 1000)]), makeOrder("B", 300)]);
    expect(result.pending).toEqual({ rows: 1, total: 300 });
    expect(result.status).toBe("PENDING");
  });

  it("catches rows that never existed in the source (the old mock-row bug)", () => {
    const orders = clean([makeOrder("A", 1000)]);
    const mockRow = { ...getPublishedRows(orders)[0], id: "M-1", price: 500 };
    const result = reconcile(orders, [...getPublishedRows(orders), mockRow]);
    expect(result.difference).toEqual({ rows: -1, total: -500 });
    expect(result.status).toBe("MISMATCH");
  });

  it("catches a price invented for a NULL (the old fill-with-500 bug)", () => {
    const [order] = clean([makeOrder("A", 7267)]);
    const filled = { ...order, cleanVersion: { ...order.cleanVersion!, price: 500 } };
    expect(reconcile([filled]).status).toBe("MISMATCH");
  });
});
