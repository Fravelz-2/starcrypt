import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import {
  getEscrowDepositAddress,
  getEscrowNetwork,
  isEscrowDepositSymbol,
} from "@/lib/escrow/deposit-addresses";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import { ESCROW_TIMEOUT_MINUTES, type EscrowTransaction } from "@/types/escrow";
import type { Order } from "@/types/order";

const schema = z.object({
  orderId: z.string(),
  amount: z.number().positive(),
  symbol: z.enum(["USDC", "SOL"]),
  depositAddress: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getRequestUser(request);
    if (!user) return jsonError("No autorizado", 401);
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const body = schema.parse(await request.json());
    if (!isEscrowDepositSymbol(body.symbol)) {
      return jsonError("Criptomoneda no soportada para escrow", 400);
    }

    const depositAddress = body.depositAddress || getEscrowDepositAddress(body.symbol);
    if (!depositAddress) {
      return jsonError("Dirección de escrow no configurada", 503);
    }

    const orderSnap = await getAdminDb().collection("orders").doc(body.orderId).get();
    if (!orderSnap.exists) return jsonError("Orden no encontrada", 404);

    const order = { id: orderSnap.id, ...orderSnap.data() } as Order;
    if (order.buyerId !== user.uid) return jsonError("No autorizado", 403);
    if (order.paymentType !== "crypto") {
      return jsonError("La orden no es de pago crypto", 400);
    }
    if (order.status !== "awaiting_payment" && order.status !== "pending_payment") {
      return jsonError("La orden ya no acepta depósito", 400);
    }

    const existing = await getAdminDb()
      .collection("escrows")
      .where("orderId", "==", body.orderId)
      .limit(1)
      .get();
    if (!existing.empty) {
      const doc = existing.docs[0]!;
      return jsonOk({ escrow: { id: doc.id, ...doc.data() } as EscrowTransaction });
    }

    const now = new Date();
    const expires = new Date(now.getTime() + ESCROW_TIMEOUT_MINUTES * 60 * 1000);
    const escrowId = `esc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const escrow: EscrowTransaction = {
      id: escrowId,
      orderId: body.orderId,
      buyerId: order.buyerId,
      sellerId: order.sellerId,
      amount: body.amount,
      symbol: body.symbol,
      network: getEscrowNetwork(body.symbol),
      depositAddress,
      status: "awaiting_deposit",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    };

    await getAdminDb().collection("escrows").doc(escrowId).set(escrow);
    return jsonOk({ escrow });
  } catch (error) {
    return handleApiError(error);
  }
}
