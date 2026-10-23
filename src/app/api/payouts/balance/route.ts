import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { computeSellerPayoutBalance } from "@/lib/payouts/seller-balance";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import type { Dispute } from "@/types/dispute";
import type { Order } from "@/types/order";
import type { FiatPayment, SellerPayout } from "@/types/payment";

export async function GET(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);
    const user = requirePermissionUser(
      await getRequestUser(request),
      "payouts.request",
    );
    const sellerId = user.sellerId;
    if (!sellerId) return jsonError("Perfil de vendedor no encontrado", 400);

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
    const payouts = payoutsSnap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as SellerPayout,
    );
    const orders = ordersSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as Order);
    const disputes = disputesSnap.docs.map(
      (d) => ({ id: d.id, ...d.data() }) as Dispute,
    );

    const balance = computeSellerPayoutBalance({
      payments,
      payouts,
      orders,
      disputes,
      sellerId,
    });

    return jsonOk(balance);
  } catch (error) {
    return handleApiError(error);
  }
}
