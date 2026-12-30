import type { World } from "./worlds";

/** The facts behind the game. Pure functions, so the numbers on screen can be tested. */

export interface Bill {
  id: number;
  who: string;
  what: string;
  where: string;
  date: string;
  amount: number;
}

// [person, item, place, date]. Every world plays out the same story with its own names.
const STORY: [number, number, number, string][] = [
  [0, 0, 0, "2026-01-10"],
  [1, 1, 0, "2026-01-18"],
  [2, 2, 1, "2026-02-06"],
  [0, 1, 1, "2026-02-20"],
  [3, 0, 1, "2026-03-04"],
  [1, 2, 0, "2026-03-15"],
];

const makeBill = (world: World, id: number, [person, item, place, date]: (typeof STORY)[number]): Bill => ({
  id,
  who: world.people[person].name,
  what: world.items[item].name,
  where: world.places[place],
  date,
  amount: world.items[item].price,
});

/** Silver: the clean bills. */
export const getSilver = (world: World): Bill[] => STORY.map((row, i) => makeBill(world, i + 1, row));

export type Problem = "copy" | "spelling" | "date" | "missing";

export interface BronzeRow {
  key: string;
  id: number;
  who: string;
  /** The name once its spelling is fixed. */
  cleanWho: string;
  what: string;
  /** The date as it was typed, which may not match the others. */
  date: string;
  cleanDate: string;
  amount: number | null;
  problem: Problem | null;
}

/** Bronze: the same bills as they really arrive, with four problems to find. */
export const getBronze = (world: World): BronzeRow[] => {
  const rows = getSilver(world).map((bill): BronzeRow => ({ key: `b${bill.id}`, id: bill.id, who: bill.who, cleanWho: bill.who, what: bill.what, date: shortDate(bill.date), cleanDate: shortDate(bill.date), amount: bill.amount, problem: null }));
  const copy: BronzeRow = { ...rows[1], key: "copy", problem: "copy" };
  const messy: BronzeRow = { ...rows[2], who: scramble(rows[2].who), problem: "spelling" };
  const oddDate: BronzeRow = { ...rows[3], date: "20.02.26", problem: "date" };
  const missing: BronzeRow = { key: "missing", id: 7, who: world.people[2].name, cleanWho: world.people[2].name, what: world.items[1].name, date: "15 Mar", cleanDate: "15 Mar", amount: null, problem: "missing" };
  return [rows[0], rows[1], copy, messy, oddDate, missing, rows[4], rows[5]];
};

/** How many Bronze rows arrive before the truck breaks down and has to start again. */
export const FIRST_TRIP = 2;

/** "Meena" to "mEENA": wrong, but still readable. */
export const scramble = (name: string): string => name.charAt(0).toLowerCase() + name.slice(1).toUpperCase();

export type ChangeKind = "new" | "changed" | "removed" | "same";

export interface Change {
  id: number;
  label: string;
  before: number | null;
  after: number | null;
  kind: ChangeKind;
}

/** What the source looks like today. The new bill belongs to the person who has moved. */
export const getToday = (world: World): Bill[] => [
  ...getSilver(world)
    .filter((bill) => bill.id !== 6)
    .map((bill) => (bill.id === 5 ? { ...bill, amount: bill.amount * 0.8 } : bill)),
  makeBill(world, 8, [0, 2, 0, "2026-04-02"]),
];

/** Change data capture: yesterday compared with today. */
export const getChanges = (world: World): Change[] => {
  const before = new Map(getSilver(world).map((bill) => [bill.id, bill]));
  const after = new Map(getToday(world).map((bill) => [bill.id, bill]));
  return [...new Set([...before.keys(), ...after.keys()])].map((id) => {
    const [old, now] = [before.get(id), after.get(id)];
    const kind = !old ? "new" : !now ? "removed" : old.amount !== now.amount ? "changed" : "same";
    return { id, label: (now ?? old)!.what, before: old?.amount ?? null, after: now?.amount ?? null, kind };
  });
};

export const MOVE_DATE = "2026-04-01";

export type History = "erase" | "keep";

/** Where the mover's money shows up, depending on whether the old city was erased or kept. */
export const getCityTotals = (world: World, history: History): { city: string; total: number }[] => {
  const [mover] = world.people;
  const own = getToday(world).filter((bill) => bill.who === mover.name);
  const isOld = (bill: Bill) => history === "keep" && bill.date < MOVE_DATE;
  return [
    { city: mover.city, total: sum(own.filter(isOld)) },
    { city: world.newCity, total: sum(own.filter((bill) => !isOld(bill))) },
  ];
};

export const sum = (bills: readonly Bill[]): number => bills.reduce((total, bill) => total + bill.amount, 0);

export type Dimension = "who" | "what" | "where" | "when";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthOf = (date: string): string => MONTHS[Number(date.slice(5, 7)) - 1];

/** 2026-02-20 to "20 Feb". */
export const shortDate = (date: string): string => `${Number(date.slice(8, 10))} ${monthOf(date)}`;

export const totalsBy = (bills: readonly Bill[], dimension: Dimension): { name: string; total: number }[] => {
  const totals = new Map<string, number>();
  for (const bill of bills) {
    const name = dimension === "when" ? monthOf(bill.date) : bill[dimension];
    totals.set(name, (totals.get(name) ?? 0) + bill.amount);
  }
  const rows = [...totals].map(([name, total]) => ({ name, total }));
  // Months stay in calendar order; everything else runs biggest first.
  return dimension === "when" ? rows : rows.sort((a, b) => b.total - a.total);
};

export type Layout = "rows" | "columns";
export type Field = "id" | "who" | "what" | "amount";
export const FIELDS: Field[] = ["id", "who", "what", "amount"];

export interface Cell {
  id: number;
  field: Field;
  text: string;
}

/** The same values on shelves: one shelf per bill, or one shelf per column. */
export const toShelves = (bills: readonly Bill[], layout: Layout): Cell[][] => {
  const cell = (bill: Bill, field: Field): Cell => ({ id: bill.id, field, text: field === "amount" ? money(bill.amount) : String(bill[field]) });
  return layout === "rows"
    ? bills.map((bill) => FIELDS.map((field) => cell(bill, field)))
    : FIELDS.map((field) => bills.map((bill) => cell(bill, field)));
};

/** How many shelves have to be opened to read one column. */
export const shelvesToOpen = (shelves: readonly Cell[][], field: Field): number =>
  shelves.filter((shelf) => shelf.some((cell) => cell.field === field)).length;

export type Machine = "add" | "match";

/** The shelf after the same boxes are delivered again and again. */
export const deliver = (bills: readonly Bill[], times: number, machine: Machine): Bill[] => {
  const arrivals = Array.from({ length: times }, () => bills).flat();
  // Matching on the bill number replaces a box instead of adding a second one.
  return machine === "add" ? arrivals : [...new Map(arrivals.map((bill) => [bill.id, bill])).values()];
};

/** Rupees the way people say them: ₹8,000, ₹60 lakh, ₹2 crore. */
export const money = (value: number): string => {
  const short = (n: number) => String(Math.round(n * 10) / 10);
  if (value >= 1e7) return `₹${short(value / 1e7)} crore`;
  if (value >= 1e5) return `₹${short(value / 1e5)} lakh`;
  return `₹${value.toLocaleString("en-IN")}`;
};

/** The finished data as a file a BI tool can open. */
export const toCsv = (world: World): string => {
  const { labels } = world;
  const [mover] = world.people;
  const cityOf = (bill: Bill) =>
    bill.who === mover.name && bill.date >= MOVE_DATE
      ? world.newCity
      : world.people.find((person) => person.name === bill.who)?.city;
  const header = ["ID", labels.who, "City", labels.what, labels.where, labels.when, labels.amount];
  const rows = getToday(world).map((b) => [b.id, b.who, cityOf(b), b.what, b.where, b.date, b.amount]);
  return [header, ...rows].map((row) => row.join(",")).join("\r\n");
};
