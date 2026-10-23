import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import {
  assertEscrowStatusTransition,
  EscrowTransitionError,
} from "@/lib/escrow/server";
import { incrementSellerSalesCount } from "@/lib/marketplace/seller-sales";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import type { EscrowStatus, EscrowTransaction } from "@/types/escrow";

const schema = z.object({
  status: z.enum(["shipped", "released"]),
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

    const ref = getAdminDb().collection("escrows").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return jsonError("Escrow no encontrado", 404);

    const escrow = { id: snap.id, ...snap.data() } as EscrowTransaction;
    const userSnap = await getAdminDb().collection("users").doc(user.uid).get();
    const sellerId = (userSnap.data()?.sellerId as string | undefined) ?? null;

    try {
      await assertEscrowStatusTransition(
        user,
        escrow,
        sellerId,
        status as EscrowStatus,
      );
    } catch (error) {
      if (error instanceof EscrowTransitionError) {
        return jsonError(error.message, 403);
      }
      throw error;
    }

    const updatedAt = new Date().toISOString();
    await ref.update({ status, updatedAt });

    if (status === "shipped") {
      await getAdminDb()
        .collection("orders")
        .doc(escrow.orderId)
        .update({ status: "shipped", updatedAt });
    }

    if (status === "released") {
      const orderRef = getAdminDb().collection("orders").doc(escrow.orderId);
      const orderSnap = await orderRef.get();
      const previousStatus = orderSnap.data()?.status as string | undefined;

      await orderRef.update({ status: "delivered", updatedAt });

      if (previousStatus !== "delivered") {
        await incrementSellerSalesCount(escrow.sellerId);
      }
    }

    return jsonOk({ ok: true, status });
  } catch (error) {
    return handleApiError(error);
  }
}
