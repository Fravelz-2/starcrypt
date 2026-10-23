import { hasPermission } from "@/lib/auth/authorize";
import { canUpdateOrderStatus } from "@/lib/auth/ownership";
import { getActiveDisputeForOrder } from "@/lib/disputes/server";
import { getAdminDb } from "@/lib/firebase/admin";
import type { VerifiedUser } from "@/lib/firebase/server-auth";
import {
  assertOrderLifecycleTransition,
  normalizeOrderStatus,
} from "@/lib/orders/transitions";
import type { Order, OrderStatus } from "@/types/order";
import type { EscrowStatus } from "@/types/escrow";

export class OrderTransitionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderTransitionError";
  }
}

async function getEscrowForOrder(orderId: string) {
  const snap = await getAdminDb()
    .collection("escrows")
    .where("orderId", "==", orderId)
    .limit(1)
    .get();
  if (snap.empty) return null;
  const doc = snap.docs[0]!;
  return { id: doc.id, ...doc.data() } as {
    id: string;
    status: EscrowStatus;
    buyerId: string;
    sellerId: string;
  };
}

export async function assertOrderStatusTransition(
  user: VerifiedUser,
  order: Order,
  nextStatus: OrderStatus,
): Promise<void> {
  if (!hasPermission(user, "orders.update.status")) {
    throw new OrderTransitionError("No autorizado");
  }

  if (!canUpdateOrderStatus(user, order)) {
    throw new OrderTransitionError("No autorizado");
  }

  try {
    assertOrderLifecycleTransition(order.status, nextStatus);
  } catch {
    throw new OrderTransitionError(
      `Transición de estado no permitida: ${order.status} → ${nextStatus}`,
    );
  }

  if (order.disputeId) {
    const activeDispute = await getActiveDisputeForOrder(order.id);
    if (activeDispute) {
      throw new OrderTransitionError("Hay una disputa activa en este pedido");
    }
  }

  const sellerId = user.sellerId ?? null;
  const isBuyer = order.buyerId === user.uid;
  const isSeller = sellerId !== null && order.sellerId === sellerId;
  const isStaff = hasPermission(user, "orders.view.any");
  const current = normalizeOrderStatus(order.status);

  if (nextStatus === "shipped") {
    if (!isSeller && !isStaff) throw new OrderTransitionError("No autorizado");
    if (current !== "paid") {
      throw new OrderTransitionError("La orden debe estar pagada para enviar");
    }
    if (order.paymentType === "crypto") {
      const escrow = await getEscrowForOrder(order.id);
      if (!escrow || escrow.status !== "funds_locked") {
        throw new OrderTransitionError("El escrow debe tener fondos bloqueados");
      }
    }
    return;
  }

  if (nextStatus === "delivered") {
    if (!isBuyer && !isStaff) throw new OrderTransitionError("No autorizado");
    if (current !== "shipped") {
      throw new OrderTransitionError("La orden debe estar enviada");
    }
    if (order.paymentType === "crypto") {
      const escrow = await getEscrowForOrder(order.id);
      if (!escrow || escrow.status !== "shipped") {
        throw new OrderTransitionError("El escrow debe estar en tránsito");
      }
    }
    return;
  }

  if (nextStatus === "cancelled") {
    if (current === "created" || current === "awaiting_payment") {
      if (!isBuyer && !isStaff) throw new OrderTransitionError("No autorizado");
      return;
    }
    if (current === "paid" || current === "shipped") {
      if (!isSeller && !isStaff) throw new OrderTransitionError("No autorizado");
      return;
    }
    throw new OrderTransitionError("Transición de estado no permitida");
  }

  throw new OrderTransitionError("Transición de estado no permitida");
}
