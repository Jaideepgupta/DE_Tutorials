"use client";

import React, { useState } from "react";
import { useJourney } from "../context/JourneyContext";
import type { Stage } from "../types";
import { getBronzeRows, sumBy } from "../lib/pipeline";
import { plural, rupees } from "../lib/format";

type Fields = Record<string, string>;
interface Layer {
  name: string;
  /** Null until the order reaches this layer. */
  fields: Fields | null;
  note?: string;
}

/** Which layer the current stage writes to. */
const LAYER_OF_STAGE: Record<Stage, number> = {
  CAPTURE: 0, INGEST: 1, STORE: 1, CLEAN: 2, MODEL: 3, SERVE: 3, CHANGE: 3, ORCHESTRATE: 3,
};

const useLayers = (): Layer[] => {
  const { journey, config } = useJourney();
  const { orders, customers, loads, silver, gold } = journey;
  const order = orders[0];
  if (!order) return [];

  const city = customers.findLast((c) => c.customerId === order.customerId)?.city ?? "";
  const copies = getBronzeRows(loads).filter((row) => row.orderId === order.id);
  const bronze = copies.at(-1);
  const clean = silver?.rows.find((row) => row.orderId === order.id);
  const fact = gold?.facts.find((f) => f.orderId === order.id);
  const dim = gold?.dimCustomer.find((d) => d.key === fact?.customerKey);
  const total = sumBy(gold?.facts ?? [], (f) => f.amount);

  return [
    {
      name: "Source app",
      fields: { customer: order.customer, product: order.product, price: rupees(order.price), date: order.eventTime.slice(0, 10), status: order.status },
      note: `Now in ${city}`,
    },
    {
      name: "Bronze",
      fields: bronze ? { customer: bronze.customer, product: bronze.product, price: bronze.price === null ? "NULL" : rupees(bronze.price), date: bronze.date, status: bronze.status } : null,
      note: `${plural(copies.length, "copy", "copies")} stored`,
    },
    {
      name: "Silver",
      fields: clean ? { customer: clean.customer, product: clean.product, price: rupees(clean.price), date: clean.date, status: clean.status } : null,
      note: "1 copy kept",
    },
    {
      name: `Gold: ${config.model.fact}`,
      fields: fact ? { customer: `key ${fact.customerKey} (${dim?.name}, ${dim?.city})`, product: `key ${fact.productKey}`, price: rupees(fact.amount), date: fact.date, status: fact.status } : null,
      note: total > 0 ? `${((100 * (fact?.amount ?? 0)) / total).toFixed(1)}% of the dashboard total` : undefined,
    },
  ];
};

export const OrderTracker = () => {
  const { stage, journey } = useJourney();
  const [isOpen, setIsOpen] = useState(false);
  const layers = useLayers();
  const current = LAYER_OF_STAGE[stage];

  if (layers.length === 0) {
    return (
      <aside id="order-tracker" className="hidden xl:block w-72 shrink-0 border-l border-panel-border bg-panel-bg p-5">
        <h2 className="font-semibold text-text-main">Your order, right now</h2>
        <p className="text-sm text-text-muted mt-2">Create an order and it will appear here at every stage, so you can see exactly what each step does to it.</p>
      </aside>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="order-tracker"
        onClick={() => setIsOpen(!isOpen)}
        className="xl:hidden fixed bottom-4 left-4 z-40 bg-blue-600 text-white rounded-full px-4 py-2 text-sm font-medium shadow-lg"
      >
        {isOpen ? "Hide your order" : "See your order"}
      </button>
      <aside
        id="order-tracker"
        aria-label="Your order at each layer"
        className={`${isOpen ? "block" : "hidden"} fixed inset-x-4 bottom-16 z-40 max-h-[65vh] rounded-2xl border shadow-2xl xl:static xl:block xl:max-h-none xl:w-72 xl:shrink-0 xl:rounded-none xl:border-0 xl:border-l xl:shadow-none border-panel-border bg-panel-bg p-5 overflow-y-auto`}
      >
        <h2 className="font-semibold text-text-main">Your order, right now</h2>
        <p className="text-xs text-text-muted mt-1 mb-5 font-mono">{journey.orders[0].id}</p>
        <ol className="space-y-5">
          {layers.map((layer, i) => {
            const previous = layers[i - 1]?.fields;
            const isCurrent = i === current;
            return (
              <li key={layer.name} aria-current={isCurrent ? "step" : undefined} className={`pl-4 border-l-2 ${isCurrent ? "border-blue-500" : "border-panel-border"}`}>
                <h3 className={`text-sm font-semibold ${isCurrent ? "text-blue-500" : "text-text-main"}`}>{layer.name}</h3>
                {layer.fields ? (
                  <>
                    <dl className="mt-2 space-y-1 text-xs">
                      {Object.entries(layer.fields).map(([field, value]) => {
                        const isChanged = previous && previous[field] !== value;
                        return (
                          <div key={field} className="flex justify-between gap-3">
                            <dt className="text-text-muted capitalize">{field}</dt>
                            <dd className={`font-mono text-right ${isChanged ? "text-amber-500 font-semibold" : "text-text-main"}`}>{value}</dd>
                          </div>
                        );
                      })}
                    </dl>
                    {layer.note && <p className="mt-2 text-xs text-text-muted">{layer.note}</p>}
                  </>
                ) : (
                  <p className="mt-1 text-xs text-text-muted">Not here yet</p>
                )}
              </li>
            );
          })}
        </ol>
        <p className="mt-5 text-xs text-text-muted"><span className="text-amber-500 font-semibold">Amber</span> means it changed from the layer above.</p>
      </aside>
    </>
  );
};
