import type { NextRequest } from "next/server";
import { z } from "zod";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { orderValidationToResponse } from "@/lib/api/order-errors";
import {
  OrderValidationError,
  validateCreateOrderInput,
} from "@/lib/checkout/validate-order";
import { createOrderBodySchema } from "@/lib/checkout/order-request-schema";
import { checkoutFiatCurrencySchema } from "@/lib/marketplace/fiat-currency-schema";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import type { CreateOrderInput } from "@/types/order";

const schema = z.object({
  order: createOrderBodySchema.extend({
    paymentType: z.literal("crypto"),
  }),
  checkoutCurrency: checkoutFiatCurrencySchema.optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getRequestUser(request);
    if (!user) return jsonError("No autorizado", 401);
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    if (process.env.NEXT_PUBLIC_CRYPTO_ENABLED !== "true") {
      return jsonError("Pagos crypto aplazados en 2026", 503);
    }

    const body = schema.parse(await request.json());
    let validated;
    try {
      validated = await validateCreateOrderInput(body.order as CreateOrderInput, {
        checkoutCurrency: body.checkoutCurrency ?? body.order.checkoutCurrency,
        buyerUid: user.uid,
        buyerSellerId: user.sellerId,
      });
    } catch (error) {
      if (error instanceof OrderValidationError) {
        return orderValidationToResponse(error);
      }
      throw error;
    }

    const input = validated.order;
    const now = new Date().toISOString();
    const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const order = {
      id: orderId,
      buyerId: user.uid,
      ...input,
      status: "awaiting_payment" as const,
      createdAt: now,
      updatedAt: now,
    };

    await getAdminDb().collection("orders").doc(orderId).set(order);
    return jsonOk({ order });
  } catch (error) {
    return handleApiError(error);
  }
}
