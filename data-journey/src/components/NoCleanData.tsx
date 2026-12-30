"use client";

import React from "react";
import { useOrder } from "../context/OrderContext";

/** Shown by Gold and Dashboard when Silver has published nothing, instead of placeholder rows. */
export const NoCleanData = () => {
  const { orders, setCurrentStage } = useOrder();
  const hasOrders = orders.length > 0;

  return (
    <div className="text-center text-text-muted py-12 px-6 border-2 border-dashed border-panel-border rounded-xl">
      <p>
        {hasOrders
          ? "No clean rows yet. Run all four cleaning machines in Silver first."
          : "No orders yet. Create one and follow it through the pipeline."}
      </p>
      <button
        onClick={() => setCurrentStage(hasOrders ? "SILVER" : "CREATE")}
        className="mt-4 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
      >
        {hasOrders ? "Go to Silver" : "Create an order"}
      </button>
    </div>
  );
};
