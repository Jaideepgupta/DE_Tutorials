import { describe, expect, it } from "vitest";
import { createOrder, createRandomOrders, getGoldenCustomerSpend } from "./orders";
import { DOMAIN_CONFIG } from "../config/domainConfig";

const order = (customer: string, price: number) =>
  createOrder({ domain: "ECOMMERCE", customer, type: "Toys", product: "Doll", price, canLosePrice: false });

describe("getGoldenCustomerSpend", () => {
  it("returns null when there are no orders", () => {
    expect(getGoldenCustomerSpend([])).toBeNull();
  });

  it("sums only the first order's customer", () => {
    const orders = [order("Jai", 3319), order("Amit", 999), order("Jai", 181)];
    expect(getGoldenCustomerSpend(orders)).toEqual({ customer: "Jai", orderCount: 2, total: 3500 });
  });
});

describe("createRandomOrders", () => {
  it("never loses the price of the very first order", () => {
    for (let i = 0; i < 200; i++) {
      const [first] = createRandomOrders("ECOMMERCE", DOMAIN_CONFIG.ECOMMERCE, 1, true);
      expect(first.rawVersion?.price).toBe(first.price);
    }
  });
});
