import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { orderValidationToResponse } from "@/lib/api/order-errors";
import {
  OrderValidationError,
  validateCreateOrderInput,
} from "@/lib/checkout/validate-order";
import { checkoutOrderRequestSchema } from "@/lib/checkout/order-request-schema";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import { getMercadoPagoPreference, isMercadoPagoConfigured } from "@/lib/mercadopago";
import { enforceNewUserDailyOrderLimit } from "@/lib/orders/enforce-new-user-order-limit";
import { NewUserOrderLimitError } from "@/lib/orders/new-user-order-limit";
import { assertOrderLifecycleTransition } from "@/lib/orders/transitions";
import { getMercadoPagoCurrencyId } from "@/lib/payments/currency-routing";
import type { CreateOrderInput } from "@/types/order";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const user = await getRequestUser(request);
    if (!user) return jsonError("No autorizado", 401);

    const body = checkoutOrderRequestSchema.parse(await request.json());
    const checkoutCurrency =
      body.checkoutCurrency ?? body.order.checkoutCurrency ?? body.order.currencyFiat;

    if (!isMercadoPagoConfigured(checkoutCurrency) || !isAdminConfigured()) {
      return jsonError("Mercado Pago no configurado", 503);
    }

    try {
      await enforceNewUserDailyOrderLimit(user.uid);
    } catch (error) {
      if (error instanceof NewUserOrderLimitError) {
        return jsonError(error.message, 429, {
          code: error.code,
          limit: error.limit,
          count: error.count,
        });
      }
      throw error;
    }

    let validated;
    try {
      validated = await validateCreateOrderInput(body.order as CreateOrderInput, {
        checkoutCurrency,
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
    const total = validated.total;
    const now = new Date().toISOString();
    const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const orderRef = getAdminDb().collection("orders").doc(orderId);

    await orderRef.set({
      id: orderId,
      buyerId: user.uid,
      ...input,
      status: "created",
      createdAt: now,
      updatedAt: now,
    });

    assertOrderLifecycleTransition("created", "awaiting_payment");

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const preference = await getMercadoPagoPreference(
      validated.checkoutCurrency,
    ).create({
      body: {
        items: [
          {
            id: input.listingId,
            title: input.listingTitle,
            quantity: input.quantity,
            unit_price: validated.order.amountFiat,
            currency_id: getMercadoPagoCurrencyId(validated.checkoutCurrency),
          },
        ],
        external_reference: orderId,
        back_urls: {
          success: `${siteUrl}/cuenta/comprador?paid=${orderId}`,
          failure: `${siteUrl}/checkout?listing=${input.listingSlug}`,
          pending: `${siteUrl}/cuenta/comprador?pending=${orderId}`,
        },
        auto_return: "approved",
        metadata: { orderId, buyerId: user.uid },
      },
    });

    const awaitingAt = new Date().toISOString();
    await orderRef.update({
      status: "awaiting_payment",
      updatedAt: awaitingAt,
      mercadoPagoPreferenceId: preference.id ?? null,
    });

    return jsonOk({
      orderId,
      initPoint: preference.init_point,
      preferenceId: preference.id,
      total,
      checkoutCurrency: validated.checkoutCurrency,
      totalEur: validated.totalEur,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
