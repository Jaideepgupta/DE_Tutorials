"use client";

import React, { useState } from "react";
import type { DomainType } from "../../types";
import { DOMAIN_CONFIG } from "../../config/domainConfig";
import { useJourney } from "../../context/JourneyContext";
import { createDraft, createRandomDrafts } from "../../lib/drafts";
import { plural, rupees } from "../../lib/format";
import { LinkedTables } from "../LinkedTables";
import { Button, DataTable, Panel } from "../ui";

const INPUT = "w-full mt-1 bg-sub-bg border border-panel-border rounded-lg px-3 py-2 text-sm text-text-main";
const BATCH_SIZES = [5, 20, 50];

const OrderForm = () => {
  const { journey, dispatch, config } = useJourney();
  const [customer, setCustomer] = useState(config.mockNames[0]);
  const [type, setType] = useState(config.mockTypes[0]);
  const [product, setProduct] = useState(config.mockProducts[0]);
  const [price, setPrice] = useState("500");
  const isFirst = journey.orders.length === 0;
  const isValid = customer.trim() !== "" && product.trim() !== "" && Number(price) > 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const draft = createDraft({
      customer: customer.trim(),
      type,
      product: product.trim(),
      price: Number(price),
      canLosePrice: !isFirst,
    });
    dispatch({ type: "ADD_ORDERS", drafts: [draft], cities: config.cities });
  };

  const addBatch = (count: number) =>
    dispatch({ type: "ADD_ORDERS", drafts: createRandomDrafts(config, count, isFirst), cities: config.cities });

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3 text-xs font-medium text-text-muted">
        <label>
          {config.fields.customer}
          <input className={INPUT} value={customer} onChange={(e) => setCustomer(e.target.value)} />
        </label>
        <label>
          {config.fields.type}
          <select className={INPUT} value={type} onChange={(e) => setType(e.target.value)}>
            {config.mockTypes.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label>
          {config.fields.product}
          <input className={INPUT} value={product} onChange={(e) => setProduct(e.target.value)} />
        </label>
        <label>
          {config.fields.price}
          <input className={INPUT} type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
      </div>
      <Button type="submit" disabled={!isValid} className="w-full">Save order</Button>
      <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-panel-border">
        <span className="text-xs text-text-muted">Or simulate a busy day:</span>
        {BATCH_SIZES.map((count) => (
          <Button key={count} variant="secondary" onClick={() => addBatch(count)}>+{count}</Button>
        ))}
      </div>
    </form>
  );
};

export const CaptureStage = () => {
  const { journey, dispatch, config } = useJourney();
  const { orders, domain } = journey;
  const hasOrders = orders.length > 0;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Industry">
        {(Object.keys(DOMAIN_CONFIG) as DomainType[]).map((id) => (
          <Button
            key={id}
            variant={id === domain ? "primary" : "secondary"}
            aria-pressed={id === domain}
            disabled={hasOrders && id !== domain}
            onClick={() => id !== domain && dispatch({ type: "SET_DOMAIN", domain: id })}
            className="flex items-center gap-2"
          >
            {DOMAIN_CONFIG[id].icon}{DOMAIN_CONFIG[id].label}
          </Button>
        ))}
        {hasOrders && <span className="text-xs text-text-muted">Start over to switch industry</span>}
      </div>
      <div className="grid lg:grid-cols-5 gap-6">
        <Panel title="Record something" subtitle="Your first one is tracked through every stage." className="lg:col-span-2">
          <OrderForm key={domain} />
        </Panel>
        <Panel
          title={config.tables.bronzeSource}
          subtitle={plural(orders.length, "row")}
          className="lg:col-span-3"
          action={hasOrders && <Button variant="secondary" onClick={() => dispatch({ type: "RESET" })}>Start over</Button>}
        >
          {hasOrders ? (
            <DataTable
              caption="Orders in the source application"
              maxHeight="max-h-72"
              headers={["ID", config.fields.customer, config.fields.product, config.fields.price, "Status"]}
              rows={orders.map((o) => ({ key: o.id, cells: [o.id, o.customer, o.product, rupees(o.price), o.status] }))}
            />
          ) : (
            <p className="text-center text-text-muted py-10 border-2 border-dashed border-panel-border rounded-xl">Nothing yet. Save your first order.</p>
          )}
        </Panel>
      </div>
      {hasOrders && <LinkedTables />}
    </>
  );
};
