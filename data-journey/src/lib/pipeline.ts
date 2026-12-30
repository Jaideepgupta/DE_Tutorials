import type {
  BronzeRow,
  CustomerVersion,
  DimCustomer,
  DimSimple,
  Gold,
  Load,
  LoadMode,
  Silver,
  SilverRow,
  SourceOrder,
} from "../types";

/** The pipeline itself: pure functions with no React, so every rule can be unit tested. */

// ---------------------------------------------------------------- ingest (source -> Bronze)

const toBronzeRow = (order: SourceOrder): BronzeRow => ({
  orderId: order.id,
  customerId: order.customerId,
  customer: order.exported.customer,
  type: order.type,
  product: order.product,
  price: order.exported.price,
  date: order.exported.date,
  status: order.status,
  eventTime: order.eventTime,
  seq: order.seq,
});

export interface IngestInput {
  orders: readonly SourceOrder[];
  customers: readonly CustomerVersion[];
  loads: readonly Load[];
  watermark: number;
}

/**
 * Appends one load to Bronze. If the connection drops, the rows that already landed stay
 * and the retry sends everything again: at-least-once delivery, hence duplicates.
 */
export const ingest = (
  { orders, customers, loads, watermark }: IngestInput,
  mode: LoadMode,
  dropsConnection: boolean
): { loads: Load[]; watermark: number } => {
  const isWanted = ({ seq }: { seq: number }) => mode === "FULL" || seq > watermark;
  const rows = orders.filter(isWanted).map(toBronzeRow);
  const customerRows = customers.filter(isWanted);
  if (rows.length === 0 && customerRows.length === 0) return { loads: [...loads], watermark };

  const id = (loads.at(-1)?.id ?? 0) + 1;
  const attempts: Load[] = [];
  if (dropsConnection && rows.length > 0) {
    // Copied, because the retry stores its own separate rows rather than the same ones.
    const landed = rows.slice(0, Math.ceil(rows.length / 2)).map((row) => ({ ...row }));
    attempts.push({ id, attempt: 1, mode, status: "PARTIAL", rows: landed, customers: [] });
  }
  attempts.push({
    id,
    attempt: attempts.length + 1,
    mode,
    status: "COMPLETE",
    rows,
    customers: customerRows,
  });

  const highestSeq = Math.max(watermark, ...[...rows, ...customerRows].map((r) => r.seq));
  return { loads: [...loads, ...attempts], watermark: highestSeq };
};

export const getBronzeRows = (loads: readonly Load[]): BronzeRow[] =>
  loads.flatMap((load) => load.rows);

// ---------------------------------------------------------------- clean (Bronze -> Silver)

export const MACHINES = ["DEDUPE", "STANDARDIZE", "VALIDATE", "FORMAT"] as const;
export type Machine = (typeof MACHINES)[number];

/** Keeps the newest version of each business key. */
export const latestBy = <T extends { seq: number }>(
  rows: readonly T[],
  getKey: (row: T) => string
): T[] => {
  const latest = new Map<string, T>();
  for (const row of rows) {
    const seen = latest.get(getKey(row));
    if (!seen || row.seq > seen.seq) latest.set(getKey(row), row);
  }
  return [...latest.values()];
};

export const standardizeName = (name: string): string =>
  name.trim().toLowerCase().replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());

/** DD-MM-YYYY to ISO YYYY-MM-DD. */
export const standardizeDate = (date: string): string => date.split("-").reverse().join("-");

const hasPrice = (row: BronzeRow): row is SilverRow => row.price !== null;

export const buildSilver = (loads: readonly Load[]): Silver => {
  const bronze = getBronzeRows(loads);
  const unique = latestBy(bronze, (row) => row.orderId);
  return {
    rows: unique.filter(hasPrice).map((row) => ({
      ...row,
      customer: standardizeName(row.customer),
      date: standardizeDate(row.date),
    })),
    // A missing price is never guessed: a made-up number would become made-up revenue.
    quarantined: unique
      .filter((row) => !hasPrice(row))
      .map((row) => ({ row, reason: "Price is NULL" })),
    duplicatesRemoved: bronze.length - unique.length,
    customers: latestBy(
      loads.flatMap((load) => load.customers),
      (version) => `${version.customerId}|${version.seq}`
    ),
  };
};

// ---------------------------------------------------------------- model (Silver -> Gold)

const buildSimpleDim = (names: readonly string[]): DimSimple[] =>
  [...new Set(names)].map((name, i) => ({ key: i + 1, name }));

/** SCD Type 2: every version keeps its own surrogate key and validity period. */
export const buildDimCustomer = (versions: readonly CustomerVersion[]): DimCustomer[] => {
  const ordered = [...versions].sort((a, b) => a.seq - b.seq);
  return ordered.map((version, i) => {
    const next = ordered.slice(i + 1).find((v) => v.customerId === version.customerId);
    return {
      key: i + 1,
      customerId: version.customerId,
      name: version.name,
      city: version.city,
      validFrom: version.validFrom,
      validTo: next?.validFrom ?? null,
      isCurrent: next === undefined,
    };
  });
};

/** Point-in-time lookup: the customer as they were when the order happened. */
export const findCustomerVersion = (
  dim: readonly DimCustomer[],
  customerId: string,
  eventTime: string
): DimCustomer | undefined =>
  dim.find(
    (row) =>
      row.customerId === customerId &&
      (row.validFrom === null || row.validFrom <= eventTime) &&
      (row.validTo === null || eventTime < row.validTo)
  );

export const buildGold = (silver: Silver): Gold => {
  const dimCustomer = buildDimCustomer(silver.customers);
  const dimProduct = buildSimpleDim(silver.rows.map((row) => row.product));
  const dimType = buildSimpleDim(silver.rows.map((row) => row.type));
  const keyOf = (dim: DimSimple[], name: string) => dim.find((d) => d.name === name)?.key ?? -1;

  return {
    dimCustomer,
    dimProduct,
    dimType,
    facts: silver.rows.map((row) => ({
      orderId: row.orderId,
      customerKey: findCustomerVersion(dimCustomer, row.customerId, row.eventTime)?.key ?? -1,
      productKey: keyOf(dimProduct, row.product),
      typeKey: keyOf(dimType, row.type),
      date: row.date,
      status: row.status,
      amount: row.status === "RETURNED" ? 0 : row.price,
      seq: row.seq,
    })),
  };
};

export const sumBy = <T>(rows: readonly T[], getValue: (row: T) => number): number =>
  rows.reduce((total, row) => total + getValue(row), 0);

export type Breakdown = "product" | "type" | "city" | "date";

/** The kind of query a dashboard sends: join facts to one dimension, then group. */
export const revenueBy = (gold: Gold, breakdown: Breakdown): { name: string; total: number }[] => {
  const totals = new Map<string, number>();
  for (const fact of gold.facts) {
    const name = {
      product: () => gold.dimProduct.find((d) => d.key === fact.productKey)?.name,
      type: () => gold.dimType.find((d) => d.key === fact.typeKey)?.name,
      city: () => gold.dimCustomer.find((d) => d.key === fact.customerKey)?.city,
      date: () => fact.date,
    }[breakdown]() ?? "Unknown";
    totals.set(name, (totals.get(name) ?? 0) + fact.amount);
  }
  const rows = [...totals].map(([name, total]) => ({ name, total }));
  return breakdown === "date"
    ? rows.sort((a, b) => a.name.localeCompare(b.name))
    : rows.sort((a, b) => b.total - a.total);
};

// ---------------------------------------------------------------- trust (tests + reconciliation)

export const netAmount = (order: SourceOrder): number =>
  order.status === "RETURNED" ? 0 : order.price;

export interface Bucket {
  rows: number;
  total: number;
}

export interface Reconciliation {
  source: Bucket;
  published: Bucket;
  quarantined: Bucket;
  /** New orders not published yet, plus the effect of changes not processed yet. */
  pending: Bucket;
  /** Source minus everything accounted for. Anything but zero is a pipeline bug. */
  difference: Bucket;
  status: "RECONCILED" | "PENDING" | "MISMATCH";
}

export const reconcile = (
  orders: readonly SourceOrder[],
  silver: Silver | null,
  gold: Gold | null
): Reconciliation => {
  const facts = gold?.facts ?? [];
  const factById = new Map(facts.map((fact) => [fact.orderId, fact]));
  const quarantinedIds = new Set(silver?.quarantined.map(({ row }) => row.orderId));

  const held = orders.filter((o) => quarantinedIds.has(o.id));
  const fresh = orders.filter((o) => !quarantinedIds.has(o.id) && !factById.has(o.id));
  const stale = orders.filter((o) => (factById.get(o.id)?.seq ?? o.seq) < o.seq);

  const source = { rows: orders.length, total: sumBy(orders, netAmount) };
  const published = { rows: facts.length, total: sumBy(facts, (f) => f.amount) };
  const quarantined = { rows: held.length, total: sumBy(held, netAmount) };
  const pending = {
    rows: fresh.length,
    total:
      sumBy(fresh, netAmount) +
      sumBy(stale, (o) => netAmount(o) - (factById.get(o.id)?.amount ?? 0)),
  };
  const gap = (key: keyof Bucket) =>
    source[key] - published[key] - quarantined[key] - pending[key];
  const difference = { rows: gap("rows"), total: gap("total") };

  // Tolerance absorbs floating point noise from decimal prices.
  const matches = difference.rows === 0 && Math.abs(difference.total) < 0.005;
  const isWaiting = fresh.length > 0 || stale.length > 0;
  const status = !matches ? "MISMATCH" : isWaiting ? "PENDING" : "RECONCILED";
  return { source, published, quarantined, pending, difference, status };
};

export interface TestResult {
  name: string;
  meaning: string;
  passed: boolean;
}

export const runQualityTests = (silver: Silver, gold: Gold): TestResult[] => {
  const ids = silver.rows.map((row) => row.orderId);
  return [
    { name: "unique(order_id)", meaning: "No order is counted twice", passed: new Set(ids).size === ids.length },
    { name: "not_null(price)", meaning: "Every published order has a price", passed: silver.rows.every((r) => Number.isFinite(r.price)) },
    { name: "accepted_values(status)", meaning: "Status is PLACED or RETURNED", passed: silver.rows.every((r) => ["PLACED", "RETURNED"].includes(r.status)) },
    { name: "relationships(fact -> dims)", meaning: "Every fact finds its dimension rows", passed: gold.facts.every((f) => f.customerKey > 0 && f.productKey > 0 && f.typeKey > 0) },
  ];
};

// ---------------------------------------------------------------- the whole run

export const runPipeline = (input: IngestInput, dropsConnection: boolean) => {
  const landed = ingest(input, "INCREMENTAL", dropsConnection);
  const silver = buildSilver(landed.loads);
  return { ...landed, silver, gold: buildGold(silver) };
};
