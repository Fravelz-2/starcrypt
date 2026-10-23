import { DISPUTE_OPEN_WINDOW_DAYS } from "@/lib/disputes/constants";
import type { Dispute, DisputeStatus } from "@/types/dispute";
import type { Order, OrderStatus } from "@/types/order";

const OPENABLE_ORDER_STATUSES: OrderStatus[] = ["paid", "shipped"];

export function isActiveDisputeStatus(status: DisputeStatus): boolean {
  return (
    status === "opened" ||
    status === "negotiating" ||
    status === "agreed" ||
    status === "escalated"
  );
}

export function canBuyerOpenDispute(
  order: Order,
  existingDispute: Dispute | null,
  now = new Date(),
): { ok: true } | { ok: false; reason: string } {
  if (
    order.disputeId &&
    existingDispute &&
    isActiveDisputeStatus(existingDispute.status)
  ) {
    return { ok: false, reason: "Ya existe una disputa activa para este pedido" };
  }

  if (!OPENABLE_ORDER_STATUSES.includes(order.status)) {
    return {
      ok: false,
      reason: "Solo puedes abrir disputa en pedidos pagados o enviados",
    };
  }

  const createdAt = new Date(order.createdAt);
  const deadline = new Date(createdAt);
  deadline.setDate(deadline.getDate() + DISPUTE_OPEN_WINDOW_DAYS);
  if (now > deadline) {
    return {
      ok: false,
      reason: `El plazo de ${DISPUTE_OPEN_WINDOW_DAYS} días para abrir disputa ha vencido`,
    };
  }

  return { ok: true };
}

export function addBusinessDays(from: Date, days: number): Date {
  const result = new Date(from);
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return result;
}

export function addHours(from: Date, hours: number): Date {
  return new Date(from.getTime() + hours * 60 * 60 * 1000);
}
