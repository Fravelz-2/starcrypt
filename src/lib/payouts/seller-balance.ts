import type { FiatPayment } from "@/types/payment";
import type { Dispute } from "@/types/dispute";
import type { Order } from "@/types/order";
import { isActiveDisputeStatus } from "@/lib/disputes/eligibility";

function isOrderPaymentWithdrawable(
  order: Order,
  disputesByOrderId: Map<string, Dispute>,
  now: Date,
): boolean {
  const dispute = disputesByOrderId.get(order.id);
  if (dispute && isActiveDisputeStatus(dispute.status)) return false;

  if (order.status === "delivered") return true;

  if (order.status === "shipped" && order.holdUntil) {
    return now >= new Date(order.holdUntil);
  }

  return false;
}

export type SellerBalanceBreakdown = {
  available: number;
  pending: number;
};

export function computeSellerPayoutBalance(input: {
  payments: FiatPayment[];
  payouts: { amount: number; sellerId: string }[];
  orders: Order[];
  disputes: Dispute[];
  sellerId: string;
  now?: Date;
}): SellerBalanceBreakdown {
  const now = input.now ?? new Date();
  const disputesByOrderId = new Map<string, Dispute>();
  for (const dispute of input.disputes) {
    if (isActiveDisputeStatus(dispute.status)) {
      disputesByOrderId.set(dispute.orderId, dispute);
    }
  }
  const ordersById = new Map(input.orders.map((o) => [o.id, o]));

  let withdrawable = 0;
  let totalEarned = 0;

  for (const payment of input.payments) {
    if (payment.sellerId !== input.sellerId || payment.status !== "succeeded") continue;
    totalEarned += payment.sellerAmount;
    const order = ordersById.get(payment.orderId);
    if (order && isOrderPaymentWithdrawable(order, disputesByOrderId, now)) {
      withdrawable += payment.sellerAmount;
    }
  }

  const paidOut = input.payouts
    .filter((p) => p.sellerId === input.sellerId)
    .reduce((sum, p) => sum + p.amount, 0);

  return {
    available: Math.max(0, withdrawable - paidOut),
    pending: Math.max(0, totalEarned - withdrawable),
  };
}

export function computeAvailableSellerBalance(input: {
  payments: FiatPayment[];
  payouts: { amount: number }[];
  orders: Order[];
  disputes: Dispute[];
  sellerId: string;
  now?: Date;
}): number {
  return computeSellerPayoutBalance({
    ...input,
    payouts: input.payouts.map((p) => ({ ...p, sellerId: input.sellerId })),
  }).available;
}
