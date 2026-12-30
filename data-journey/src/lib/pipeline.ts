import type { Order, OrderClean, OrderRaw } from "../types";

/**
 * Silver cleaning rules and the source-to-Gold reconciliation check.
 * Kept free of React so every stage shares one definition and it can be unit tested.
 */

export const SILVER_MACHINES = ["DEDUPE", "STANDARDIZE", "VALIDATE", "FORMAT"] as const;
export type SilverMachine = (typeof SILVER_MACHINES)[number];

export const isSilverComplete = (machinesRun: readonly string[]): boolean =>
  SILVER_MACHINES.every((machine) => machinesRun.includes(machine));

/** A record with no usable price can't be counted, and guessing one would invent revenue. */
export const hasValidPrice = (
  raw: OrderRaw
): raw is OrderRaw & { price: number | string } =>
  raw.price !== null &&
  String(raw.price).trim() !== "" &&
  Number.isFinite(Number(raw.price));

/** Applies the finished Silver step to one order: publish it, or quarantine it. */
export const applySilver = (order: Order, machinesRun: readonly string[]): Order => {
  const raw = order.rawVersion;
  const issuesFixed = [...machinesRun];

  if (!raw || !isSilverComplete(machinesRun)) {
    return { ...order, cleanVersion: null, quarantineReason: null, issuesFixed };
  }
  if (!hasValidPrice(raw)) {
    return { ...order, cleanVersion: null, quarantineReason: "Price is NULL", issuesFixed };
  }
  return {
    ...order,
    cleanVersion: {
      id: raw.id,
      customer: order.customer,
      type: raw.type,
      product: raw.product,
      price: Number(raw.price),
      date: new Date(order.date).toLocaleDateString("en-GB"),
    },
    quarantineReason: null,
    issuesFixed,
  };
};

/** The only rows Gold and the Dashboard may aggregate. */
export const getPublishedRows = (orders: readonly Order[]): OrderClean[] =>
  orders.flatMap((order) => (order.cleanVersion ? [order.cleanVersion] : []));

export interface Bucket {
  rows: number;
  total: number;
}

export interface Reconciliation {
  source: Bucket;
  published: Bucket;
  quarantined: Bucket;
  /** Created after Silver last ran, or Silver has not finished. */
  pending: Bucket;
  /** Source minus everything accounted for. Anything but zero is a pipeline bug. */
  difference: Bucket;
  status: "RECONCILED" | "PENDING" | "MISMATCH";
}

const bucket = (prices: number[]): Bucket => ({
  rows: prices.length,
  total: prices.reduce((sum, price) => sum + price, 0),
});

/**
 * Compares the OLTP source with what was published. Published uses the cleaned price and
 * the other buckets use the source price, so a changed or invented price shows up as a gap.
 */
export const reconcile = (
  orders: readonly Order[],
  publishedRows: readonly OrderClean[] = getPublishedRows(orders)
): Reconciliation => {
  const source = bucket(orders.map((o) => o.price));
  const published = bucket(publishedRows.map((row) => row.price));
  const quarantined = bucket(
    orders.filter((o) => o.quarantineReason !== null).map((o) => o.price)
  );
  const pending = bucket(
    orders
      .filter((o) => o.cleanVersion === null && o.quarantineReason === null)
      .map((o) => o.price)
  );
  const gap = (key: keyof Bucket) =>
    source[key] - published[key] - quarantined[key] - pending[key];
  const difference = { rows: gap("rows"), total: gap("total") };

  // Tolerance absorbs floating point noise from decimal prices.
  const matches = difference.rows === 0 && Math.abs(difference.total) < 0.005;
  const status = !matches ? "MISMATCH" : pending.rows > 0 ? "PENDING" : "RECONCILED";

  return { source, published, quarantined, pending, difference, status };
};
