"use client";

import React from "react";
import ReactFlow, { Background, Edge, Node, Position } from "reactflow";
import "reactflow/dist/style.css";
import { useJourney } from "../context/JourneyContext";
import { useStepper } from "../hooks/useStepper";
import { netAmount, sumBy } from "../lib/pipeline";
import { plural, rupees } from "../lib/format";
import { Button, Panel } from "./ui";

/** Products is deliberately absent: a total never needs the product name. */
const QUERY_PATH = ["customers", "orders", "payments"];

const EDGES = [
  { id: "customers-orders", source: "customers", target: "orders" },
  { id: "orders-products", source: "orders", target: "products" },
  { id: "orders-payments", source: "orders", target: "payments" },
];

const TableCard = ({ title, rows }: { title: string; rows: string[] }) => (
  <div className="text-sm text-left">
    <strong className="block border-b pb-1 mb-1 border-panel-border">{title}</strong>
    {rows.map((row) => <div key={row}>{row}</div>)}
  </div>
);

/** How the source database really stores the first order: split across linked tables. */
export const LinkedTables = () => {
  const { journey, config, isEli5Mode } = useJourney();
  const { step, isRunning, start } = useStepper();
  const order = journey.orders[0];
  const own = journey.orders.filter((o) => o.customerId === order.customerId);
  const productId = `P-${1 + config.mockProducts.indexOf(order.product) || 99}`;
  const more = own.length > 1 ? [`+ ${own.length - 1} more for ${order.customer}`] : [];

  const isDone = step > 0 && !isRunning;
  const visited = QUERY_PATH.slice(0, step);
  const activeTable = isRunning ? visited.at(-1) : undefined;

  const tables = [
    { id: "customers", x: 0, y: 95, title: config.tables.oltpCustomers, rows: [`ID: ${order.customerId}`, `Name: ${order.customer}`] },
    { id: "orders", x: 290, y: 85, title: config.tables.oltpOrders, rows: [`ID: ${order.id}`, `Cust_ID: ${order.customerId}`, `Prod_ID: ${productId}`, ...more] },
    { id: "products", x: 580, y: 0, title: config.tables.oltpProducts, rows: [`ID: ${productId}`, `Name: ${order.product}`] },
    { id: "payments", x: 580, y: 170, title: config.tables.oltpPayments, rows: [`Order_ID: ${order.id}`, `Amt: ${rupees(order.price)}`, ...more] },
  ];

  const nodes: Node[] = tables.map(({ id, x, y, title, rows }) => ({
    id,
    position: { x, y },
    sourcePosition: Position.Right,
    targetPosition: Position.Left,
    data: { label: <TableCard title={title} rows={rows} /> },
    // Inline, because React Flow's own stylesheet overrides utility classes on nodes.
    style: {
      width: 210,
      padding: 12,
      borderRadius: isEli5Mode ? 16 : 8,
      borderWidth: 2,
      background: "var(--theme-panel-bg)",
      color: "var(--theme-text-main)",
      borderColor: id === activeTable ? "#3b82f6" : visited.includes(id) ? "#10b981" : "var(--theme-panel-border)",
      boxShadow: id === activeTable ? "0 0 24px rgba(59, 130, 246, 0.6)" : "none",
      transition: "border-color 0.3s, box-shadow 0.3s",
    },
  }));

  const edges: Edge[] = EDGES.map((edge) => {
    const isFollowed = visited.includes(edge.source) && visited.includes(edge.target);
    const isActive = isFollowed && edge.target === activeTable;
    return {
      ...edge,
      animated: isActive,
      style: { strokeWidth: 2, stroke: isActive ? "#3b82f6" : isFollowed ? "#10b981" : "#64748b" },
    };
  });

  return (
    <Panel
      title={isEli5Mode ? "Where the shop keeps it" : "How the app really stores it"}
      subtitle="One order is split across linked tables, so each fact is saved once. Try asking it a business question."
      action={
        <Button disabled={isRunning} onClick={() => start(QUERY_PATH.length, 800)}>
          {isRunning ? `Table ${step} of ${QUERY_PATH.length}...` : `Find ${order.customer}'s total`}
        </Button>
      }
    >
      <div className="border border-panel-border overflow-x-auto bg-sub-bg rounded-xl">
        {/* Scrolls sideways on phones so the tables stay readable. */}
        <div className="h-[330px] min-w-[640px]">
          {/* Keyed so the view refits when the cards gain a line. */}
          <ReactFlow key={more.length} nodes={nodes} edges={edges} fitView fitViewOptions={{ padding: 0.1 }} minZoom={0.2} nodesDraggable={false} nodesConnectable={false} zoomOnScroll={false} preventScrolling={false} panOnDrag={false}>
            <Background color="#334155" gap={16} />
          </ReactFlow>
        </div>
      </div>
      <p role="status" className="mt-4 text-sm text-text-muted min-h-5">
        {isDone && (
          <>
            <strong className="text-text-main">{rupees(sumBy(own, netAmount))} across {plural(own.length, "record")}.</strong>{" "}
            It took {QUERY_PATH.length} tables to answer one question. Fine for one customer, but slow for every customer, every day, on the database your app depends on.
          </>
        )}
      </p>
    </Panel>
  );
};
