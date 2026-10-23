import "server-only";

import type { Firestore } from "firebase-admin/firestore";

import { revalidateAdminMetrics } from "@/lib/admin/metrics";
import { getAdminDb } from "@/lib/firebase/admin";
import { finalizePaidOrder } from "@/lib/marketplace/finalize-paid-order";
import { emitOpsAlert } from "@/lib/ops/alert";
import {
  assertOrderLifecycleTransition,
  isAwaitingPaymentStatus,
  normalizeOrderStatus,
} from "@/lib/orders/transitions";
import { calculatePlatformFee, calculateSellerAmount } from "@/types/payment";

export type ApprovedMpPayment = {
  id?: string | number | null;
  status?: string | null;
  external_reference?: string | null;
  transaction_amount?: number | null;
};

export type ProcessApprovedPaymentResult =
  | { outcome: "ignored"; reason: string }
  | { outcome: "duplicate"; paymentId: string; orderId: string }
  | {
      outcome: "paid";
      paymentId: string;
      orderId: string;
      stockConflict: boolean;
    }
  | { outcome: "amount_mismatch"; orderId: string; expected: number; paid: number }
  | {
      outcome: "paid_without_order_update";
      paymentId: string;
      orderId: string;
      error: string;
    };

async function logWebhookEvent(
  db: Firestore,
  entry: {
    provider: "mercadopago";
    eventType: string;
    mpPaymentId: string;
    orderId?: string;
    outcome: string;
    detail?: Record<string, unknown>;
  },
) {
  const now = new Date().toISOString();
  await db.collection("webhook_events").add({
    ...entry,
    createdAt: now,
  });
}

/**
 * Idempotent Mercado Pago → order paid path.
 * Same `payment_id` never finalizes twice; events are logged for audit/replay.
 */
export async function processApprovedMercadoPagoPayment(
  mpPayment: ApprovedMpPayment,
  db: Firestore = getAdminDb(),
): Promise<ProcessApprovedPaymentResult> {
  if (mpPayment.id === undefined || mpPayment.id === null) {
    await logWebhookEvent(db, {
      provider: "mercadopago",
      eventType: "payment",
      mpPaymentId: "unknown",
      outcome: "ignored_no_payment_id",
    });
    return { outcome: "ignored", reason: "missing_payment_id" };
  }

  const mpPaymentId = String(mpPayment.id);

  if (mpPayment.status !== "approved") {
    await logWebhookEvent(db, {
      provider: "mercadopago",
      eventType: "payment",
      mpPaymentId,
      outcome: "ignored_not_approved",
      detail: { status: mpPayment.status },
    });
    return { outcome: "ignored", reason: "not_approved" };
  }

  const orderId = mpPayment.external_reference;
  if (!orderId) {
    await logWebhookEvent(db, {
      provider: "mercadopago",
      eventType: "payment",
      mpPaymentId,
      outcome: "ignored_no_order",
    });
    return { outcome: "ignored", reason: "missing_external_reference" };
  }

  const paymentDocId = `mp-${mpPaymentId}`;
  const paymentRef = db.collection("payments").doc(paymentDocId);
  const orderRef = db.collection("orders").doc(orderId);

  const orderSnap = await orderRef.get();
  if (!orderSnap.exists) {
    await logWebhookEvent(db, {
      provider: "mercadopago",
      eventType: "payment",
      mpPaymentId,
      orderId,
      outcome: "ignored_order_missing",
    });
    await emitOpsAlert({
      code: "mp_paid_order_missing",
      message: "MP approved payment references a missing order",
      context: { mpPaymentId, orderId },
    });
    return { outcome: "ignored", reason: "order_not_found" };
  }

  const order = orderSnap.data()!;
  const expectedTotal = Number(order.amountFiat) * Number(order.quantity);
  const paidTotal = mpPayment.transaction_amount ?? 0;
  if (Math.abs(paidTotal - expectedTotal) > 0.01) {
    await logWebhookEvent(db, {
      provider: "mercadopago",
      eventType: "payment",
      mpPaymentId,
      orderId,
      outcome: "amount_mismatch",
      detail: { expectedTotal, paidTotal },
    });
    await emitOpsAlert({
      code: "amount_mismatch",
      message: "MP transaction_amount does not match order total",
      context: { mpPaymentId, orderId, expectedTotal, paidTotal },
    });
    return {
      outcome: "amount_mismatch",
      orderId,
      expected: expectedTotal,
      paid: paidTotal,
    };
  }

  const existingPayment = await paymentRef.get();
  if (existingPayment.exists) {
    // Heal: payment locked but order still awaiting (prior finalize failed).
    if (isAwaitingPaymentStatus(String(order.status))) {
      assertOrderLifecycleTransition(
        normalizeOrderStatus(String(order.status)),
        "paid",
      );
      try {
        const healed = await finalizePaidOrder({
          orderId,
          listingId: String(order.listingId),
          quantity: Number(order.quantity),
        });
        await logWebhookEvent(db, {
          provider: "mercadopago",
          eventType: "payment",
          mpPaymentId,
          orderId,
          outcome: "healed_paid",
          detail: { stockConflict: healed.stockConflict },
        });
        await emitOpsAlert({
          code: "healed_paid",
          message: "Payment existed while order still awaiting; healed to paid",
          severity: "warning",
          context: { mpPaymentId, orderId, paymentId: paymentDocId },
        });
        revalidateAdminMetrics();
        return {
          outcome: "paid",
          paymentId: paymentDocId,
          orderId,
          stockConflict: healed.stockConflict,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "finalize_failed";
        await logWebhookEvent(db, {
          provider: "mercadopago",
          eventType: "payment",
          mpPaymentId,
          orderId,
          outcome: "paid_without_order_update",
          detail: { error: errorMessage, phase: "heal" },
        });
        await emitOpsAlert({
          code: "paid_without_order_update",
          message: "Payment doc exists but order finalize failed on heal",
          context: {
            mpPaymentId,
            orderId,
            paymentId: paymentDocId,
            error: errorMessage,
          },
        });
        return {
          outcome: "paid_without_order_update",
          paymentId: paymentDocId,
          orderId,
          error: errorMessage,
        };
      }
    }
    await logWebhookEvent(db, {
      provider: "mercadopago",
      eventType: "payment",
      mpPaymentId,
      orderId,
      outcome: "duplicate",
    });
    return { outcome: "duplicate", paymentId: paymentDocId, orderId };
  }

  if (!isAwaitingPaymentStatus(String(order.status))) {
    await logWebhookEvent(db, {
      provider: "mercadopago",
      eventType: "payment",
      mpPaymentId,
      orderId,
      outcome: "ignored_wrong_status",
      detail: { status: order.status },
    });
    return { outcome: "ignored", reason: "order_not_awaiting_payment" };
  }

  assertOrderLifecycleTransition(normalizeOrderStatus(String(order.status)), "paid");

  // Create payment doc first as idempotency lock (create fails on race).
  try {
    await paymentRef.create({
      id: paymentDocId,
      orderId,
      buyerId: order.buyerId,
      sellerId: order.sellerId,
      provider: "mercadopago",
      amount: expectedTotal,
      currency: order.currencyFiat,
      platformFee: calculatePlatformFee(expectedTotal),
      sellerAmount: calculateSellerAmount(expectedTotal),
      status: "succeeded",
      mpPaymentId,
      createdAt: new Date().toISOString(),
    });
  } catch {
    // Race: another delivery created the lock — re-read and heal if needed.
    const racedOrder = await orderRef.get();
    const racedData = racedOrder.data();
    if (racedData && isAwaitingPaymentStatus(String(racedData.status))) {
      try {
        const healed = await finalizePaidOrder({
          orderId,
          listingId: String(racedData.listingId),
          quantity: Number(racedData.quantity),
        });
        await logWebhookEvent(db, {
          provider: "mercadopago",
          eventType: "payment",
          mpPaymentId,
          orderId,
          outcome: "healed_paid",
          detail: { stockConflict: healed.stockConflict, phase: "duplicate_race" },
        });
        await emitOpsAlert({
          code: "healed_paid",
          message: "Duplicate-race heal: order was still awaiting payment",
          severity: "warning",
          context: { mpPaymentId, orderId, paymentId: paymentDocId },
        });
        revalidateAdminMetrics();
        return {
          outcome: "paid",
          paymentId: paymentDocId,
          orderId,
          stockConflict: healed.stockConflict,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "finalize_failed";
        await logWebhookEvent(db, {
          provider: "mercadopago",
          eventType: "payment",
          mpPaymentId,
          orderId,
          outcome: "paid_without_order_update",
          detail: { error: errorMessage, phase: "duplicate_race" },
        });
        await emitOpsAlert({
          code: "paid_without_order_update",
          message: "Duplicate-race: payment locked but order finalize failed",
          context: {
            mpPaymentId,
            orderId,
            paymentId: paymentDocId,
            error: errorMessage,
          },
        });
        return {
          outcome: "paid_without_order_update",
          paymentId: paymentDocId,
          orderId,
          error: errorMessage,
        };
      }
    }
    await logWebhookEvent(db, {
      provider: "mercadopago",
      eventType: "payment",
      mpPaymentId,
      orderId,
      outcome: "duplicate_race",
    });
    return { outcome: "duplicate", paymentId: paymentDocId, orderId };
  }

  try {
    const finalized = await finalizePaidOrder({
      orderId,
      listingId: String(order.listingId),
      quantity: Number(order.quantity),
    });

    await logWebhookEvent(db, {
      provider: "mercadopago",
      eventType: "payment",
      mpPaymentId,
      orderId,
      outcome: "paid",
      detail: { stockConflict: finalized.stockConflict },
    });

    revalidateAdminMetrics();

    return {
      outcome: "paid",
      paymentId: paymentDocId,
      orderId,
      stockConflict: finalized.stockConflict,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "finalize_failed";
    await logWebhookEvent(db, {
      provider: "mercadopago",
      eventType: "payment",
      mpPaymentId,
      orderId,
      outcome: "paid_without_order_update",
      detail: { error: errorMessage },
    });
    await emitOpsAlert({
      code: "paid_without_order_update",
      message:
        "MP payment recorded but order status was not updated to paid — needs ops",
      context: { mpPaymentId, orderId, paymentId: paymentDocId, error: errorMessage },
    });
    return {
      outcome: "paid_without_order_update",
      paymentId: paymentDocId,
      orderId,
      error: errorMessage,
    };
  }
}
