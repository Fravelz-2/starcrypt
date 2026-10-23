import type { OrderStatus } from "@/types/order";

/**
 * Domain lifecycle for fiat orders (guide 04).
 * DB may still contain legacy `pending_payment` — normalize before transitioning.
 */
export type OrderLifecycleStatus =
  "created" | "awaiting_payment" | "paid" | "shipped" | "delivered" | "cancelled";

const ALLOWED: Record<OrderLifecycleStatus, readonly OrderLifecycleStatus[]> = {
  created: ["awaiting_payment", "cancelled"],
  awaiting_payment: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

/** Map Firestore / legacy statuses onto the domain lifecycle. */
export function normalizeOrderStatus(status: string): OrderLifecycleStatus {
  if (status === "pending_payment") return "awaiting_payment";
  if (
    status === "created" ||
    status === "awaiting_payment" ||
    status === "paid" ||
    status === "shipped" ||
    status === "delivered" ||
    status === "cancelled"
  ) {
    return status;
  }
  throw new Error(`Unknown order status: ${status}`);
}

export function canTransitionOrderStatus(
  from: OrderLifecycleStatus | string,
  to: OrderLifecycleStatus | string,
): boolean {
  const fromN = normalizeOrderStatus(String(from));
  const toN = normalizeOrderStatus(String(to));
  return ALLOWED[fromN].includes(toN);
}

export function assertOrderLifecycleTransition(
  from: OrderLifecycleStatus | string,
  to: OrderLifecycleStatus | string,
): void {
  if (!canTransitionOrderStatus(from, to)) {
    throw new Error(`Invalid order transition: ${String(from)} → ${String(to)}`);
  }
}

/** Statuses that still await Mercado Pago approval. */
export function isAwaitingPaymentStatus(status: OrderStatus | string): boolean {
  const n = normalizeOrderStatus(String(status));
  return n === "awaiting_payment" || n === "created";
}
