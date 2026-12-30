import type { Gold } from "../types";
import { revenueBy, sumBy } from "./pipeline";

/** What different consumers build from the same Gold tables. */

export interface CustomerSummary {
  customerId: string;
  name: string;
  city: string;
  orders: number;
  averageValue: number;
  returnRate: number;
}

/** One row per customer, whatever number of historical versions they have. */
export const summarizeCustomers = (gold: Gold): CustomerSummary[] =>
  gold.dimCustomer
    .filter((customer) => customer.isCurrent)
    .map((customer) => {
      const keys = gold.dimCustomer.filter((d) => d.customerId === customer.customerId).map((d) => d.key);
      const facts = gold.facts.filter((fact) => keys.includes(fact.customerKey));
      const kept = facts.filter((fact) => fact.status !== "RETURNED");
      return {
        customerId: customer.customerId,
        name: customer.name,
        city: customer.city,
        orders: facts.length,
        averageValue: kept.length ? Math.round(sumBy(kept, (f) => f.amount) / kept.length) : 0,
        returnRate: facts.length ? (facts.length - kept.length) / facts.length : 0,
      };
    })
    .filter((customer) => customer.orders > 0);

/** The lowest spenders, for a campaign to win them back. */
export const pickForCampaign = (customers: readonly CustomerSummary[], count: number): CustomerSummary[] =>
  [...customers]
    .sort((a, b) => a.orders * a.averageValue - b.orders * b.averageValue)
    .slice(0, count);

export const maskName = (name: string): string => `${name.charAt(0)}${"*".repeat(5)}`;

export const topCity = (gold: Gold) => revenueBy(gold, "city").at(0);
