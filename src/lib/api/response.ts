import { NextResponse } from "next/server";

import {
  SellerVerificationRequiredError,
  sellerVerificationErrorResponse,
} from "@/lib/marketplace/require-seller-verified";

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function jsonError(
  message: string,
  status = 400,
  extra?: Record<string, unknown>,
) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof SellerVerificationRequiredError) {
    return NextResponse.json(sellerVerificationErrorResponse(), { status: 403 });
  }
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") return jsonError("No autorizado", 401);
    if (error.message === "FORBIDDEN") return jsonError("Prohibido", 403);
    if (process.env.NODE_ENV === "production") {
      return jsonError("Solicitud inválida", 400);
    }
    return jsonError(error.message, 400);
  }
  return jsonError("Error interno", 500);
}
