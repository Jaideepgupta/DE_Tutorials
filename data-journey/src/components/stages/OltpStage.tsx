"use client";

import React, { useState } from "react";
import ReactFlow, { Background, Edge, Node, Position } from "reactflow";
import "reactflow/dist/style.css";
import { CheckCircle2 } from "lucide-react";
import { StageHeader } from "../StageHeader";
import { useOrder } from "../../context/OrderContext";
import { DOMAIN_CONFIG } from "../../config/domainConfig";
import { getGoldenCustomerSpend } from "../../lib/orders";

const CUSTOMER_ID = "C-123";
const PRODUCT_ID = "P-456";
const PAYMENT_ID = "PAY-789";
const EXAMPLE_PRICE = 500;

/** Products is deliberately absent: total spend never needs the product name. */
const QUERY_PATH = ["customers", "orders", "payments"];
const HOP_MS = 1000;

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

export const OltpStage = () => {
  const { orders, activeDomain, isEli5Mode } = useOrder();
  const config = DOMAIN_CONFIG[activeDomain];
  // Number of tables visited so far; null until the query is run.
  const [hops, setHops] = useState<number | null>(null);

  const spend = getGoldenCustomerSpend(orders)
    ?? { customer: config.mockNames[0], orderCount: 1, total: EXAMPLE_PRICE };
  const orderId = orders[0]?.id ?? "ORD-999";
  const otherOrders = spend.orderCount - 1;
  const moreRows = otherOrders > 0 ? [`+ ${otherOrders} more for ${spend.customer}`] : [];

  const isDone = hops !== null && hops > QUERY_PATH.length;
  const isRunning = hops !== null && !isDone;
  const visited = QUERY_PATH.slice(0, hops ?? 0);
  const activeTable = isRunning ? visited.at(-1) : undefined;

  const runQuery = () => {
    let step = 1;
    setHops(step);
    const interval = setInterval(() => {
      step++;
      setHops(step);
      if (step > QUERY_PATH.length) clearInterval(interval);
    }, HOP_MS);
  };

  const tables = [
    { id: "customers", x: 0, y: 95, title: config.tables.oltpCustomers, rows: [`ID: ${CUSTOMER_ID}`, `Name: ${spend.customer}`] },
    { id: "orders", x: 290, y: 85, title: config.tables.oltpOrders, rows: [`ID: ${orderId}`, `Cust_ID: ${CUSTOMER_ID}`, `Prod_ID: ${PRODUCT_ID}`, ...moreRows] },
    { id: "products", x: 580, y: 0, title: config.tables.oltpProducts, rows: [`ID: ${PRODUCT_ID}`, `Name: ${orders[0]?.product ?? config.mockProducts[0]}`] },
    { id: "payments", x: 580, y: 170, title: config.tables.oltpPayments, rows: [`ID: ${PAYMENT_ID}`, `Order_ID: ${orderId}`, `Amt: ₹${orders[0]?.price ?? EXAMPLE_PRICE}`, ...moreRows] },
  ];

  const nodes: Node[] = tables.map(({ id, x, y, title, rows }) => {
    const isActive = id === activeTable;
    const wasVisited = visited.includes(id);
    return {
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
        borderColor: isActive ? "#3b82f6" : wasVisited ? "#10b981" : "var(--theme-panel-border)",
        boxShadow: isActive ? "0 0 24px rgba(59, 130, 246, 0.6)" : "none",
        transition: "border-color 0.3s, box-shadow 0.3s",
      },
    };
  });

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
    <div className="max-w-5xl mx-auto py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <StageHeader 
        title={isEli5Mode ? "Stage 2: The Store's filing system" : "Stage 2: OLTP System"} 
        problem={isEli5Mode 
          ? "We split data into different cabinets to save space, but finding all info about one customer requires checking many cabinets."
          : "Storing data quickly means splitting it into linked tables (Normalization). But answering business questions becomes slow."}
      />

      <div className={`bg-panel-bg p-4 sm:p-6 border border-panel-border shadow-xl ${isEli5Mode ? 'rounded-3xl' : 'rounded-2xl'}`}>
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <div>
            <h2 className="text-xl font-semibold text-text-main">Relational Database (OLTP)</h2>
            <p className="text-sm text-text-muted mt-1">
              Each fact is stored once and linked by ID, so writes are fast and safe.
            </p>
          </div>
          <button
            onClick={runQuery}
            disabled={isRunning}
            className={`px-6 py-2.5 font-medium transition-all ${isEli5Mode ? 'rounded-2xl' : 'rounded-lg'} ${
              isRunning 
                ? "bg-blue-600/50 text-white/70 cursor-not-allowed" 
                : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20"
            }`}
          >
            {isRunning ? `Table ${hops} of ${QUERY_PATH.length}...` : `Find ${spend.customer}'s Total`}
          </button>
        </div>

        <div className={`border border-panel-border overflow-x-auto bg-sub-bg ${isEli5Mode ? 'rounded-2xl' : 'rounded-xl'}`}>
          {/* Scrolls sideways on phones so the tables stay readable. */}
          <div className="h-[350px] min-w-[640px]">
          <ReactFlow 
            nodes={nodes} 
            edges={edges} 
            fitView 
            fitViewOptions={{ padding: 0.1 }}
            minZoom={0.2}
            nodesDraggable={false}
            nodesConnectable={false}
            zoomOnScroll={false}
            preventScrolling={false}
            panOnDrag={false}
          >
            <Background color="#334155" gap={16} />
          </ReactFlow>
          </div>
        </div>

        <div role="status" className="mt-4 min-h-12 flex items-center text-sm text-text-muted">
          {isDone ? (
            <p className="flex items-start gap-2">
              <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="text-text-main">
                  {spend.customer}: ₹{spend.total} across {spend.orderCount} {spend.orderCount === 1 ? "record" : "records"}.
                </strong>{" "}
                It took {QUERY_PATH.length} linked tables to answer one question. {config.tables.oltpProducts}{" "}
                was skipped because the total doesn&apos;t need it.
              </span>
            </p>
          ) : orders.length === 0 ? (
            <p>Showing example data. Create an order in Stage 1 to see your own.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
};
