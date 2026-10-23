import { normalizeOrderStatus } from "@/lib/orders/transitions";

export type CheckoutConversionInput = {
  status: string;
};

export type CheckoutConversionMetrics = {
  /** Orders that entered checkout (awaiting_payment or later, incl. cancelled after checkout). */
  checkouts: number;
  /** Orders that reached paid or a post-paid status (shipped / delivered). */
  paid: number;
  /** paid / checkouts * 100; null when no checkouts. */
  checkoutToPaidPercent: number | null;
};

const CHECKOUT_REACHED = new Set([
  "awaiting_payment",
  "paid",
  "shipped",
  "delivered",
  "cancelled",
]);

const PAID_REACHED = new Set(["paid", "shipped", "delivered"]);

/**
 * % of checkouts that reach paid (or later fulfillment).
 *
 * - Checkout = order normalized past `created` (preference created / payment started).
 * - Paid = status paid | shipped | delivered.
 * - Cancelled after checkout counts as checkout but not paid.
 * - Legacy `pending_payment` counts as checkout.
 */
export function computeCheckoutToPaidMetrics(
  orders: CheckoutConversionInput[],
): CheckoutConversionMetrics {
  let checkouts = 0;
  let paid = 0;

  for (const order of orders) {
    let status: string;
    try {
      status = normalizeOrderStatus(order.status);
    } catch {
      continue;
    }

    if (status === "created") continue;
    if (!CHECKOUT_REACHED.has(status)) continue;

    checkouts += 1;
    if (PAID_REACHED.has(status)) paid += 1;
  }

  return {
    checkouts,
    paid,
    checkoutToPaidPercent:
      checkouts === 0 ? null : Math.round((paid / checkouts) * 1000) / 10,
  };
}
