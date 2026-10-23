import { describe, expect, it } from "vitest";

import {
  assertOrderLifecycleTransition,
  canTransitionOrderStatus,
  isAwaitingPaymentStatus,
  normalizeOrderStatus,
  type OrderLifecycleStatus,
} from "@/lib/orders/transitions";

const ALL: OrderLifecycleStatus[] = [
  "created",
  "awaiting_payment",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
];

describe("order lifecycle transitions", () => {
  it("normalizes legacy pending_payment to awaiting_payment", () => {
    expect(normalizeOrderStatus("pending_payment")).toBe("awaiting_payment");
  });

  it("throws on unknown status", () => {
    expect(() => normalizeOrderStatus("refunded")).toThrow(/Unknown order status/);
  });

  it("allows created → awaiting_payment → paid", () => {
    expect(canTransitionOrderStatus("created", "awaiting_payment")).toBe(true);
    expect(canTransitionOrderStatus("awaiting_payment", "paid")).toBe(true);
    expect(canTransitionOrderStatus("created", "paid")).toBe(false);
  });

  it("allows pending_payment → paid via normalize", () => {
    expect(canTransitionOrderStatus("pending_payment", "paid")).toBe(true);
    expect(() =>
      assertOrderLifecycleTransition("pending_payment", "paid"),
    ).not.toThrow();
  });

  it("allows paid → shipped", () => {
    expect(canTransitionOrderStatus("paid", "shipped")).toBe(true);
    expect(() => assertOrderLifecycleTransition("paid", "shipped")).not.toThrow();
    expect(canTransitionOrderStatus("awaiting_payment", "shipped")).toBe(false);
    expect(canTransitionOrderStatus("created", "shipped")).toBe(false);
  });

  it("allows shipped → delivered", () => {
    expect(canTransitionOrderStatus("shipped", "delivered")).toBe(true);
    expect(canTransitionOrderStatus("paid", "delivered")).toBe(false);
  });

  it("allows cancel from non-terminal states", () => {
    expect(canTransitionOrderStatus("created", "cancelled")).toBe(true);
    expect(canTransitionOrderStatus("awaiting_payment", "cancelled")).toBe(true);
    expect(canTransitionOrderStatus("pending_payment", "cancelled")).toBe(true);
    expect(canTransitionOrderStatus("paid", "cancelled")).toBe(true);
    expect(canTransitionOrderStatus("shipped", "cancelled")).toBe(true);
    expect(() => assertOrderLifecycleTransition("paid", "cancelled")).not.toThrow();
  });

  it("rejects transitions out of terminal states", () => {
    for (const to of ALL) {
      expect(canTransitionOrderStatus("delivered", to)).toBe(false);
      expect(canTransitionOrderStatus("cancelled", to)).toBe(false);
    }
  });

  it("rejects invalid transitions", () => {
    expect(canTransitionOrderStatus("paid", "awaiting_payment")).toBe(false);
    expect(canTransitionOrderStatus("shipped", "paid")).toBe(false);
    expect(canTransitionOrderStatus("delivered", "cancelled")).toBe(false);
    expect(() => assertOrderLifecycleTransition("paid", "created")).toThrow(
      /Invalid order transition/,
    );
    expect(() => assertOrderLifecycleTransition("cancelled", "paid")).toThrow(
      /Invalid order transition/,
    );
  });

  it("detects awaiting payment statuses", () => {
    expect(isAwaitingPaymentStatus("created")).toBe(true);
    expect(isAwaitingPaymentStatus("awaiting_payment")).toBe(true);
    expect(isAwaitingPaymentStatus("pending_payment")).toBe(true);
    expect(isAwaitingPaymentStatus("paid")).toBe(false);
    expect(isAwaitingPaymentStatus("shipped")).toBe(false);
    expect(isAwaitingPaymentStatus("cancelled")).toBe(false);
  });
});
