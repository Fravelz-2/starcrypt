import { describe, expect, it } from "vitest";

import {
  canBuyerReviewOrder,
  isOrderReviewable,
} from "@/lib/marketplace/review-eligibility";
import type { Order } from "@/types/order";

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: "ord-1",
    buyerId: "buyer-1",
    sellerId: "seller-1",
    listingId: "listing-1",
    listingSlug: "producto",
    listingTitle: "Producto",
    quantity: 1,
    amountFiat: 100,
    currencyFiat: "ARS",
    paymentType: "fiat",
    paymentMethod: "fiat",
    status: "delivered",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("isOrderReviewable", () => {
  it("allows delivered orders", () => {
    expect(isOrderReviewable("delivered")).toBe(true);
  });

  it("rejects non-delivered orders", () => {
    expect(isOrderReviewable("shipped")).toBe(false);
    expect(isOrderReviewable("paid")).toBe(false);
    expect(isOrderReviewable("cancelled")).toBe(false);
  });
});

describe("canBuyerReviewOrder", () => {
  it("allows the buyer on a delivered order without prior review", () => {
    const order = makeOrder();
    expect(canBuyerReviewOrder(order, "buyer-1", new Set())).toBe(true);
  });

  it("rejects other buyers", () => {
    const order = makeOrder();
    expect(canBuyerReviewOrder(order, "buyer-2", new Set())).toBe(false);
  });

  it("rejects orders that are not delivered", () => {
    const order = makeOrder({ status: "shipped" });
    expect(canBuyerReviewOrder(order, "buyer-1", new Set())).toBe(false);
  });

  it("rejects orders already reviewed", () => {
    const order = makeOrder();
    expect(canBuyerReviewOrder(order, "buyer-1", new Set(["ord-1"]))).toBe(false);
  });
});
