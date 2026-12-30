import { describe, expect, it } from "vitest";
import { shelvesToOpen, toShelves, deliver, FIRST_TRIP, getBronze, getChanges, getCityTotals, getSilver, getToday, money, sum, toCsv, totalsBy, type Dimension } from "./rules";
import { WORLDS } from "./worlds";

describe.each(WORLDS)("$name", (world) => {
  it("turns Bronze into Silver once its four problems are fixed", () => {
    const bronze = getBronze(world);
    expect(bronze.filter((row) => row.problem).map((row) => row.problem)).toEqual(["copy", "spelling", "date", "missing"]);
    const kept = bronze.filter((row) => row.problem !== "copy" && row.problem !== "missing");
    expect(kept.map((row) => row.amount)).toEqual(getSilver(world).map((bill) => bill.amount));
  });

  it("opens every shelf for one column in rows, and a single shelf in columns", () => {
    const bills = getSilver(world).slice(0, 4);
    const [rows, columns] = [toShelves(bills, "rows"), toShelves(bills, "columns")];
    expect(shelvesToOpen(rows, "amount")).toBe(4);
    expect(shelvesToOpen(columns, "amount")).toBe(1);
    const values = (shelves: typeof rows) => shelves.flat().map((cell) => `${cell.id}${cell.field}${cell.text}`).sort();
    expect(values(columns)).toEqual(values(rows));
  });

  it("gets its copy from the truck starting again", () => {
    const bronze = getBronze(world);
    expect(bronze[FIRST_TRIP].problem).toBe("copy");
    expect(bronze[FIRST_TRIP].id).toBe(bronze[FIRST_TRIP - 1].id);
  });

  it("is safe to deliver twice only when boxes are matched", () => {
    const today = getToday(world);
    expect(sum(deliver(today, 2, "add"))).toBe(2 * sum(today));
    expect(deliver(today, 3, "match")).toEqual(today);
  });

  it("has exactly one new, one changed and one removed bill", () => {
    const kinds = getChanges(world).map((change) => change.kind).filter((kind) => kind !== "same").sort();
    expect(kinds).toEqual(["changed", "new", "removed"]);
  });

  it("keeps the mover's total the same however history is stored", () => {
    const erased = getCityTotals(world, "erase");
    const kept = getCityTotals(world, "keep");
    expect(erased[0].total).toBe(0);
    expect(kept.every((city) => city.total > 0)).toBe(true);
    expect(kept[0].total + kept[1].total).toBe(erased[1].total);
  });

  it("shows the same total on every chart", () => {
    const today = getToday(world);
    for (const dimension of ["who", "what", "where", "when"] satisfies Dimension[]) {
      expect(totalsBy(today, dimension).reduce((t, row) => t + row.total, 0)).toBe(sum(today));
    }
  });

  it("exports one line for each bill, plus a header", () => {
    const lines = toCsv(world).split("\r\n");
    expect(lines).toHaveLength(getToday(world).length + 1);
    expect(new Set(lines.map((line) => line.split(",").length))).toEqual(new Set([7]));
  });
});

it("writes money the Indian way", () => {
  expect([400, 12000, 6000000, 20000000].map(money)).toEqual(["₹400", "₹12,000", "₹60 lakh", "₹2 crore"]);
});
