import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { orderValidationToResponse } from "@/lib/api/order-errors";
import { checkoutOrderRequestSchema } from "@/lib/checkout/order-request-schema";
import {
  OrderValidationError,
  validateCreateOrderInput,
} from "@/lib/checkout/validate-order";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import { finalizePaidOrder } from "@/lib/marketplace/finalize-paid-order";
import { enforceNewUserDailyOrderLimit } from "@/lib/orders/enforce-new-user-order-limit";
import { NewUserOrderLimitError } from "@/lib/orders/new-user-order-limit";
import { assertOrderLifecycleTransition } from "@/lib/orders/transitions";
import { roundEur } from "@/lib/payments/virtual-balance";
import {
  chargeVirtualBalance,
  InsufficientVirtualBalanceError,
  refundVirtualBalance,
} from "@/lib/payments/virtual-wallet-server";
import type { CreateOrderInput } from "@/types/order";

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = await getRequestUser(request);
    if (!user) return jsonError("No autorizado", 401);

    const body = checkoutOrderRequestSchema.parse(await request.json());
    if (body.order.paymentType !== "fiat") {
      return jsonError("El dinero virtual paga el precio fiat del catálogo", 400);
    }

    const checkoutCurrency =
      body.checkoutCurrency ?? body.order.checkoutCurrency ?? body.order.currencyFiat;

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
    const amountEur = roundEur(validated.totalEur);
    const now = new Date().toISOString();
    const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const orderRef = getAdminDb().collection("orders").doc(orderId);
    let charged = false;

    try {
      await chargeVirtualBalance({
        uid: user.uid,
        orderId,
        amountEur,
      });
      charged = true;

      await orderRef.set({
        id: orderId,
        buyerId: user.uid,
        ...input,
        paymentRail: "virtual",
        status: "created",
        createdAt: now,
        updatedAt: now,
      });

      assertOrderLifecycleTransition("created", "awaiting_payment");
      const awaitingAt = new Date().toISOString();
      await orderRef.update({
        status: "awaiting_payment",
        updatedAt: awaitingAt,
      });

      assertOrderLifecycleTransition("awaiting_payment", "paid");
      const finalized = await finalizePaidOrder({
        orderId,
        listingId: input.listingId,
        quantity: input.quantity,
      });

      return jsonOk({
        orderId,
        status: "paid",
        amountEur,
        total: validated.total,
        checkoutCurrency: validated.checkoutCurrency,
        stockConflict: finalized.stockConflict,
      });
    } catch (error) {
      if (error instanceof InsufficientVirtualBalanceError) {
        return jsonError(error.message, 402, {
          code: error.code,
          balanceEur: error.balanceEur,
          requiredEur: error.requiredEur,
        });
      }
      if (charged) {
        await refundVirtualBalance({
          uid: user.uid,
          orderId,
          note: "Devolución: el pedido no pudo quedar pagado.",
        });
        await orderRef.set(
          {
            status: "cancelled",
            updatedAt: new Date().toISOString(),
          },
          { merge: true },
        );
      }
      throw error;
    }
  } catch (error) {
    return handleApiError(error);
  }
}
