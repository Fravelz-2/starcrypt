import { NextRequest } from "next/server";

import { jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getMercadoPagoPayment, isMercadoPagoConfigured } from "@/lib/mercadopago";
import { processApprovedMercadoPagoPayment } from "@/lib/mercadopago/process-approved-payment";
import {
  getMercadoPagoWebhookSecret,
  verifyMercadoPagoWebhookSignature,
} from "@/lib/mercadopago/webhook";

export async function POST(request: NextRequest) {
  if (!isMercadoPagoConfigured() || !isAdminConfigured()) {
    return jsonError("Mercado Pago no configurado", 503);
  }

  if (!getMercadoPagoWebhookSecret()) {
    return jsonError("Webhook no configurado", 400);
  }

  const body = (await request.json()) as {
    type?: string;
    data?: { id?: string };
  };

  if (body.type !== "payment" || !body.data?.id) {
    return jsonOk({ received: true });
  }

  const mpPaymentId = body.data.id;
  const queryDataId = request.nextUrl.searchParams.get("data.id");
  const signatureDataId = queryDataId ?? mpPaymentId;

  if (!verifyMercadoPagoWebhookSignature(request, signatureDataId)) {
    return jsonError("Firma inválida", 400);
  }

  const mpPayment = await getMercadoPagoPayment().get({ id: mpPaymentId });
  const result = await processApprovedMercadoPagoPayment(mpPayment, getAdminDb());

  if (result.outcome === "amount_mismatch") {
    return jsonError("Monto de pago no coincide con la orden", 400);
  }

  return jsonOk({ received: true, outcome: result.outcome });
}
