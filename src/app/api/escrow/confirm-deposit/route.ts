import { z } from "zod";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { verifyEscrowDepositTx } from "@/lib/escrow/verify-deposit";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import { finalizePaidOrder } from "@/lib/marketplace/finalize-paid-order";
import type { CryptoSymbol } from "@/types/marketplace";
import type { NextRequest } from "next/server";

const schema = z.object({
  escrowId: z.string(),
  txHash: z.string().min(1),
});

async function markOrderPaidFromEscrow(orderId: string) {
  const orderSnap = await getAdminDb().collection("orders").doc(orderId).get();
  if (!orderSnap.exists) return;

  const order = orderSnap.data()!;
  await finalizePaidOrder({
    orderId,
    listingId: String(order.listingId),
    quantity: Number(order.quantity),
  });
}

export async function POST(request: NextRequest) {
  try {
    const user = await getRequestUser(request);
    if (!user) return jsonError("No autorizado", 401);
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const { escrowId, txHash } = schema.parse(await request.json());
    const ref = getAdminDb().collection("escrows").doc(escrowId);
    const snap = await ref.get();
    if (!snap.exists) return jsonError("Escrow no encontrado", 404);

    const escrow = snap.data()!;
    if (escrow.buyerId !== user.uid) return jsonError("No autorizado", 403);
    if (escrow.status !== "awaiting_deposit") {
      return jsonError("Estado de escrow inválido", 400);
    }

    const normalizedTxHash = txHash.trim();
    const depositAddress = escrow.depositAddress;
    if (!depositAddress) {
      return jsonError("Dirección de escrow no configurada", 503);
    }

    const verification = await verifyEscrowDepositTx({
      txHash: normalizedTxHash,
      depositAddress,
      amount: escrow.amount,
      symbol: escrow.symbol as CryptoSymbol,
    });

    if (!verification.ok) {
      return jsonError(verification.reason, 400);
    }

    await ref.update({
      status: "funds_locked",
      txHash: normalizedTxHash,
      updatedAt: new Date().toISOString(),
    });
    await markOrderPaidFromEscrow(String(escrow.orderId));

    return jsonOk({
      status: "funds_locked",
      depositAddress,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
