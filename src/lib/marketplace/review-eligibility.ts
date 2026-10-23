import type { Order, OrderStatus } from "@/types/order";

const REVIEWABLE_ORDER_STATUSES: OrderStatus[] = ["delivered"];

export function isOrderReviewable(status: OrderStatus): boolean {
  return REVIEWABLE_ORDER_STATUSES.includes(status);
}

export function canBuyerReviewOrder(
  order: Order,
  buyerId: string,
  reviewedOrderIds: Set<string>,
): boolean {
  return (
    order.buyerId === buyerId &&
    isOrderReviewable(order.status) &&
    !reviewedOrderIds.has(order.id)
  );
}
