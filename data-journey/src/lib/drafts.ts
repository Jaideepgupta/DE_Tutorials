import type { DomainConfig } from "../config/domainConfig";
import type { OrderDraft } from "../types";

const NULL_PRICE_RATE = 0.2;
const HISTORY_DAYS = 7;

const randomInt = (max: number): number => Math.floor(Math.random() * max);
const pick = <T>(items: readonly T[]): T => items[randomInt(items.length)];
const pad = (value: number): string => String(value).padStart(2, "0");

interface DraftInput {
  customer: string;
  type: string;
  product: string;
  price: number;
  eventTime?: Date;
  /** False for the very first order, so the one you follow can always reach the dashboard. */
  canLosePrice: boolean;
}

/** One order, plus the messy way the source system will export it. */
export const createDraft = ({ eventTime = new Date(), canLosePrice, ...order }: DraftInput): OrderDraft => ({
  ...order,
  eventTime: eventTime.toISOString(),
  exported: {
    customer: Math.random() > 0.5 ? order.customer.toUpperCase() : order.customer.toLowerCase(),
    price: canLosePrice && Math.random() < NULL_PRICE_RATE ? null : order.price,
    date: `${pad(eventTime.getDate())}-${pad(eventTime.getMonth() + 1)}-${eventTime.getFullYear()}`,
  },
});

export const createRandomDrafts = (config: DomainConfig, count: number, isFirstBatch: boolean): OrderDraft[] =>
  Array.from({ length: count }, (_, i) => {
    // Spread over the last week so the dashboard timeline has real history.
    const eventTime = new Date();
    eventTime.setDate(eventTime.getDate() - randomInt(HISTORY_DAYS));
    return createDraft({
      customer: pick(config.mockNames),
      type: pick(config.mockTypes),
      product: pick(config.mockProducts),
      price: 100 + randomInt(9000),
      eventTime,
      canLosePrice: !(isFirstBatch && i === 0),
    });
  });
