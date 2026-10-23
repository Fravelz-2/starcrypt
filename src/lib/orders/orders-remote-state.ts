import type { Order } from "@/types/order";

export type OrdersRemoteState = {
  orders: Order[];
  ready: boolean;
};

export type OrdersRemoteAction =
  | { type: "reset" }
  | { type: "mergeBuyer"; buyerOrders: Order[]; sellerId?: string }
  | { type: "mergeSeller"; sellerOrders: Order[]; buyerId: string };

function mergeOrderLists(
  prev: Order[],
  incoming: Order[],
  preserve: (entry: Order) => boolean,
): Order[] {
  const preserved = prev.filter(preserve);
  const merged = new Map<string, Order>();
  for (const entry of [...preserved, ...incoming]) {
    merged.set(entry.id, entry);
  }
  return Array.from(merged.values());
}

export function ordersRemoteReducer(
  state: OrdersRemoteState,
  action: OrdersRemoteAction,
): OrdersRemoteState {
  switch (action.type) {
    case "reset":
      return { orders: [], ready: false };
    case "mergeBuyer":
      return {
        ready: true,
        orders: mergeOrderLists(state.orders, action.buyerOrders, (entry) =>
          action.sellerId ? entry.sellerId === action.sellerId : false,
        ),
      };
    case "mergeSeller":
      return {
        ready: true,
        orders: mergeOrderLists(
          state.orders,
          action.sellerOrders,
          (entry) => entry.buyerId === action.buyerId,
        ),
      };
  }
}
