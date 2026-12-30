import { describe, expect, it } from "vitest";
import type { OrderDraft } from "../types";
import { emptyJourney, journeyReducer, type JourneyAction } from "./journey";
import { maskName, pickForCampaign, summarizeCustomers } from "./consumers";

const draft = (customer: string, price: number): OrderDraft => ({
  customer, price, type: "Website", product: "Doll", eventTime: "2026-12-20T10:00:00.000Z",
  exported: { customer, price, date: "20-12-2026" },
});
const actions: JourneyAction[] = [
  { type: "ADD_ORDERS", drafts: [draft("Jai", 100), draft("Jai", 300), draft("Amit", 50)], cities: ["Delhi", "Pune"] },
  { type: "RETURN_ORDER", orderId: "ORD-1001" },
  { type: "MOVE_CUSTOMER", customerId: "C-101", city: "Goa", movedAt: "2026-12-25T00:00:00.000Z" },
  { type: "RUN_PIPELINE", dropsConnection: true },
];
const gold = actions.reduce(journeyReducer, emptyJourney("ECOMMERCE")).gold!;

describe("consumers", () => {
  it("counts a customer once across versions and leaves refunds out of the average", () => {
    expect(summarizeCustomers(gold)[1]).toEqual({ customerId: "C-101", name: "Jai", city: "Goa", orders: 2, averageValue: 300, returnRate: 0.5 });
  });

  it("picks the lowest spenders and hides names", () => {
    expect(pickForCampaign(summarizeCustomers(gold), 1)[0].name).toBe("Amit");
    expect(maskName("Amit")).toBe("A*****");
  });
});
