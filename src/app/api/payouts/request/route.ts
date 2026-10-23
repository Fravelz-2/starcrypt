import { z } from "zod";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { computeAvailableSellerBalance } from "@/lib/payouts/seller-balance";
import { requireSellerVerified } from "@/lib/marketplace/require-seller-verified";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import type { Dispute } from "@/types/dispute";
import type { Order } from "@/types/order";
import type { FiatPayment } from "@/types/payment";
import type { NextRequest } from "next/server";

const schema = z.object({
  amount: z.number().positive(),
  currency: z.enum(["EUR", "USD"]),
});

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);
    const user = requirePermissionUser(
      await getRequestUser(request),
      "payouts.request",
    );

    const body = schema.parse(await request.json());
    const sellerId = user.sellerId;
    if (!sellerId) return jsonError("Perfil de vendedor no encontrado", 400);

    await requireSellerVerified(sellerId);

    const db = getAdminDb();

    const [paymentsSnap, payoutsSnap, ordersSnap, disputesSnap] = await Promise.all([
      db
        .collection("payments")
        .where("sellerId", "==", sellerId)
        .where("status", "==", "succeeded")
        .get(),
      db.collection("payouts").where("sellerId", "==", sellerId).get(),
      db.collection("orders").where("sellerId", "==", sellerId).get(),
      db.collection("disputes").where("sellerId", "==", sellerId).get(),
    ]);

    const payments = paymentsSnap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as FiatPayment,
    );
    const payouts = payoutsSnap.docs.map((d) => ({
      amount: d.data().amount ?? 0,
    }));
    const orders = ordersSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Order);
    const disputes = disputesSnap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as Dispute,
    );

    const balance = computeAvailableSellerBalance({
      payments,
      payouts,
      orders,
      disputes,
      sellerId,
    });

    if (body.amount > balance) {
      return jsonError(
        "Saldo insuficiente. Solo puedes retirar fondos de pedidos entregados o fuera del periodo de disputa.",
        400,
      );
    }

    const payoutId = `payout-${Date.now()}`;
    await db.collection("payouts").doc(payoutId).set({
      id: payoutId,
      sellerId,
      amount: body.amount,
      currency: body.currency,
      method: "bank_transfer",
      status: "pending",
      createdAt: new Date().toISOString(),
    });

    return jsonOk({ payoutId });
  } catch (error) {
    return handleApiError(error);
  }
}
