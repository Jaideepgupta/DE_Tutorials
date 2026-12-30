import type { DomainConfig } from "../config/domainConfig";
import type { DomainType, Order } from "../types";

const ID_PREFIX: Record<DomainType, string> = {
  ECOMMERCE: "ORD-",
  HOSPITAL: "PAT-",
  REAL_ESTATE: "PROP-",
  MANUFACTURING: "DEF-",
};

const NULL_PRICE_RATE = 0.2;
const HISTORY_DAYS = 7;

const randomInt = (max: number): number => Math.floor(Math.random() * max);
const pick = <T>(items: readonly T[]): T => items[randomInt(items.length)];

/** Spreads bulk orders over the last week so the Dashboard timeline has real history. */
const randomRecentDate = (): Date => {
  const date = new Date();
  date.setDate(date.getDate() - randomInt(HISTORY_DAYS));
  return date;
};

interface NewOrder {
  domain: DomainType;
  customer: string;
  type: string;
  product: string;
  price: number;
  createdAt?: Date;
  /** False for the first order: the Golden Thread must be able to reach the Dashboard. */
  canLosePrice: boolean;
}

/** Builds a source order together with the messy copy that lands in Bronze. */
export const createOrder = ({
  domain,
  customer,
  type,
  product,
  price,
  createdAt = new Date(),
  canLosePrice,
}: NewOrder): Order => {
  const id = `${ID_PREFIX[domain]}${1000 + randomInt(9000)}`;

  return {
    id,
    customer,
    type,
    product,
    price,
    date: createdAt.toISOString(),
    stage: "CREATE",
    rawVersion: {
      id,
      customer: Math.random() > 0.5 ? customer.toUpperCase() : customer.toLowerCase(),
      type,
      product,
      price: canLosePrice && Math.random() < NULL_PRICE_RATE ? null : price,
      date: createdAt.toLocaleDateString("en-GB").replace(/\//g, "-"),
    },
    cleanVersion: null,
    quarantineReason: null,
    issuesFixed: [],
  };
};

export const createRandomOrders = (
  domain: DomainType,
  config: DomainConfig,
  count: number,
  isFirstBatch: boolean
): Order[] =>
  Array.from({ length: count }, (_, i) =>
    createOrder({
      domain,
      customer: pick(config.mockNames),
      type: pick(config.mockTypes),
      product: pick(config.mockProducts),
      price: 100 + randomInt(9000),
      createdAt: randomRecentDate(),
      canLosePrice: !(isFirstBatch && i === 0),
    })
  );

export interface CustomerSpend {
  customer: string;
  orderCount: number;
  total: number;
}

/** What the Golden Thread's customer spent in the source, or null before any order exists. */
export const getGoldenCustomerSpend = (orders: readonly Order[]): CustomerSpend | null => {
  if (orders.length === 0) return null;
  const { customer } = orders[0];
  const own = orders.filter((order) => order.customer === customer);
  return {
    customer,
    orderCount: own.length,
    total: own.reduce((sum, order) => sum + order.price, 0),
  };
};
