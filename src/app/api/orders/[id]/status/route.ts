import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { revalidateAdminMetrics } from "@/lib/admin/metrics";
import { assertOrderStatusTransition, OrderTransitionError } from "@/lib/orders/server";
import { ORDER_HOLD_AFTER_SHIPPED_DAYS } from "@/lib/disputes/constants";
import { incrementSellerSalesCount } from "@/lib/marketplace/seller-sales";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import type { Order, OrderStatus } from "@/types/order";

const schema = z.object({
  status: z.enum(["shipped", "delivered", "cancelled"]),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getRequestUser(request);
    if (!user) return jsonError("No autorizado", 401);
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const { id } = await params;
    const { status } = schema.parse(await request.json());

    const ref = getAdminDb().collection("orders").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return jsonError("Orden no encontrada", 404);

    const order = { id: snap.id, ...snap.data() } as Order;

    try {
      await assertOrderStatusTransition(user, order, status as OrderStatus);
    } catch (error) {
      if (error instanceof OrderTransitionError) {
        return jsonError(error.message, 403);
      }
      throw error;
    }

    const updatedAt = new Date().toISOString();
    const orderPatch: Record<string, string> = { status, updatedAt };

    if (status === "shipped" && order.status !== "shipped") {
      const shippedAt = updatedAt;
      const holdUntil = new Date(
        Date.now() + ORDER_HOLD_AFTER_SHIPPED_DAYS * 24 * 60 * 60 * 1000,
      ).toISOString();
      orderPatch.shippedAt = shippedAt;
      orderPatch.holdUntil = holdUntil;
    }

    await ref.update(orderPatch);

    if (status === "delivered" && order.status !== "delivered") {
      await incrementSellerSalesCount(order.sellerId);
    }

    if (status === "delivered" && order.paymentType === "crypto") {
      const escrowSnap = await getAdminDb()
        .collection("escrows")
        .where("orderId", "==", id)
        .limit(1)
        .get();
      if (!escrowSnap.empty) {
        await escrowSnap.docs[0]!.ref.update({
          status: "released",
          updatedAt,
        });
      }
    }

    revalidateAdminMetrics();
    return jsonOk({ ok: true, status });
  } catch (error) {
    return handleApiError(error);
  }
}
