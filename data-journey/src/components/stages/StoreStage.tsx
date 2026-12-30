"use client";

import React, { useState } from "react";
import { FileJson, Lock } from "lucide-react";
import { useJourney } from "../../context/JourneyContext";
import { getBronzeRows } from "../../lib/pipeline";
import { plural } from "../../lib/format";
import { Button, Choice, NotReady, Panel } from "../ui";

const PREVIEW_ROWS = 3;
const DEMO_ROWS = 4;
const COLUMNS = ["id", "customer", "product", "price"] as const;
type Layout = "ROW" | "COLUMN";

const FileLayoutDemo = () => {
  const { journey } = useJourney();
  const [layout, setLayout] = useState<Layout>("ROW");
  const rows = getBronzeRows(journey.loads).slice(0, DEMO_ROWS).map((row) => ({
    id: row.orderId,
    customer: row.customer,
    product: row.product,
    price: String(row.price ?? "NULL"),
  }));
  const toCell = (row: (typeof rows)[number], i: number, column: (typeof COLUMNS)[number]) => ({
    key: `${i}-${column}`,
    value: row[column],
    isRead: layout === "ROW" || column === "price",
  });
  const cells = layout === "ROW"
    ? rows.flatMap((row, i) => COLUMNS.map((column) => toCell(row, i, column)))
    : COLUMNS.flatMap((column) => rows.map((row, i) => toCell(row, i, column)));

  return (
    <Panel
      title="Same data, two file layouts"
      subtitle={<>The question is <code>SELECT SUM(price)</code>. Highlighted values are the ones that must be read.</>}
      action={<Choice label="File layout" value={layout} onChange={setLayout} options={[{ value: "ROW", label: "By row (CSV, JSON)" }, { value: "COLUMN", label: "By column (Parquet)" }]} />}
    >
      <div className="flex flex-wrap gap-1 font-mono text-xs">
        {cells.map((cell) => (
          <span key={cell.key} className={`px-2 py-1 rounded border ${cell.isRead ? "bg-blue-500/20 border-blue-500 text-text-main" : "bg-sub-bg border-panel-border text-text-muted"}`}>
            {cell.value}
          </span>
        ))}
      </div>
      <p role="status" className="mt-4 text-sm text-text-muted">
        <strong className="text-text-main">Reads {cells.filter((c) => c.isRead).length} of {cells.length} values.</strong>{" "}
        {layout === "ROW"
          ? "Rows are stored end to end, so names and products are read along with the prices."
          : "Prices sit together, so everything else is skipped. On a wide table with millions of rows, that is a huge saving."}
      </p>
    </Panel>
  );
};

export const StoreStage = () => {
  const { journey, config } = useJourney();
  const { loads } = journey;
  const [selected, setSelected] = useState(0);
  const [isEditRefused, setIsEditRefused] = useState(false);

  if (loads.length === 0) {
    return <NotReady message="Raw storage is empty. Copy some data into it first." goTo="INGEST" />;
  }

  const load = loads[selected];
  const preview = load.rows.slice(0, PREVIEW_ROWS).map((row) => JSON.stringify({
    order_id: row.orderId,
    customer: row.customer,
    product: row.product,
    price: row.price,
    order_date: row.date,
    status: row.status,
    change_no: row.seq,
  }, null, 1));

  return (
    <>
      <div className="grid lg:grid-cols-5 gap-6">
        <Panel title="The data lake" subtitle={<span className="font-mono text-xs break-all">s3://lake/{config.tables.lakeFolder}/</span>} className="lg:col-span-2">
          <ul className="space-y-2 max-h-96 overflow-y-auto">
            {loads.map((item, i) => (
              <li key={`${item.id}-${item.attempt}`}>
                <button
                  type="button"
                  aria-pressed={i === selected}
                  onClick={() => { setSelected(i); setIsEditRefused(false); }}
                  className={`w-full text-left p-3 rounded-xl border flex items-center gap-3 ${i === selected ? "border-blue-500 bg-blue-500/10" : "border-panel-border bg-sub-bg"}`}
                >
                  <FileJson size={20} className={`shrink-0 ${item.status === "PARTIAL" ? "text-red-500" : "text-amber-500"}`} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block font-mono text-xs text-text-main break-all">load_id={item.id}/attempt_{item.attempt}.json</span>
                    <span className="block text-xs text-text-muted">{plural(item.rows.length, "row")}{item.status === "PARTIAL" && ", from the dropped connection"}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel
          title="Inside the file"
          subtitle="Messy names, odd dates and missing prices are all kept as they came."
          className="lg:col-span-3"
          action={
            <Button variant="secondary" onClick={() => setIsEditRefused(true)} className="flex items-center gap-2">
              <Lock size={14} aria-hidden="true" />Fix the mistakes here
            </Button>
          }
        >
          {isEditRefused && (
            <p role="alert" className="mb-4 p-3 rounded-xl border border-amber-500 bg-amber-500/10 text-sm text-text-main">
              Not here. If you edit Bronze and your fix is wrong, the original is gone for good. Leave it alone and fix a copy in Clean.
            </p>
          )}
          {preview.length === 0 ? (
            <p className="text-sm text-text-muted">No orders in this load, only customer changes.</p>
          ) : (
            <pre className="text-xs text-text-main bg-sub-bg border border-panel-border rounded-xl p-4 overflow-x-auto">{preview.join("\n")}</pre>
          )}
          {load.rows.length > PREVIEW_ROWS && <p className="mt-2 text-xs text-text-muted">and {load.rows.length - PREVIEW_ROWS} more</p>}
        </Panel>
      </div>
      <FileLayoutDemo />
    </>
  );
};
