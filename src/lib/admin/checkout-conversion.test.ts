import { describe, expect, it } from "vitest";

import { computeCheckoutToPaidMetrics } from "@/lib/admin/checkout-conversion";

describe("computeCheckoutToPaidMetrics", () => {
  it("returns null percent with no checkouts", () => {
    expect(computeCheckoutToPaidMetrics([])).toEqual({
      checkouts: 0,
      paid: 0,
      checkoutToPaidPercent: null,
    });
    expect(computeCheckoutToPaidMetrics([{ status: "created" }])).toEqual({
      checkouts: 0,
      paid: 0,
      checkoutToPaidPercent: null,
    });
  });

  it("counts awaiting and paid, ignores pure created", () => {
    const result = computeCheckoutToPaidMetrics([
      { status: "created" },
      { status: "awaiting_payment" },
      { status: "pending_payment" },
      { status: "paid" },
      { status: "shipped" },
      { status: "delivered" },
      { status: "cancelled" },
    ]);
    // awaiting, pending, paid, shipped, delivered, cancelled = 6 checkouts
    // paid, shipped, delivered = 3 paid
    expect(result.checkouts).toBe(6);
    expect(result.paid).toBe(3);
    expect(result.checkoutToPaidPercent).toBe(50);
  });

  it("treats cancelled-after-checkout as checkout not paid", () => {
    const result = computeCheckoutToPaidMetrics([
      { status: "awaiting_payment" },
      { status: "cancelled" },
      { status: "paid" },
    ]);
    expect(result).toEqual({
      checkouts: 3,
      paid: 1,
      checkoutToPaidPercent: 33.3,
    });
  });
});
