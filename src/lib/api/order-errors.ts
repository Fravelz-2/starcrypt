import { OrderValidationError } from "@/lib/checkout/validate-order";
import { jsonError } from "@/lib/api/response";

export function orderValidationToResponse(error: OrderValidationError) {
  const status =
    error.code === "LISTING_NOT_FOUND"
      ? 404
      : error.code === "LISTING_UNAVAILABLE" || error.code === "INSUFFICIENT_STOCK"
        ? 409
        : error.code === "SELF_PURCHASE"
          ? 403
          : 400;
  return jsonError(error.message, status);
}
