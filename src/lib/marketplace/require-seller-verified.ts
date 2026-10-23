import { loadSellerVerified } from "@/lib/marketplace/load-seller-verified";

const SELLER_VERIFICATION_REQUIRED = "SELLER_VERIFICATION_REQUIRED";

export class SellerVerificationRequiredError extends Error {
  code = SELLER_VERIFICATION_REQUIRED;

  constructor(
    message = "Tu cuenta de vendedor debe ser aprobada por un administrador para publicar y cobrar",
  ) {
    super(message);
    this.name = "SellerVerificationRequiredError";
  }
}

export async function requireSellerVerified(sellerId: string): Promise<void> {
  const verified = await loadSellerVerified(sellerId);
  if (!verified) {
    throw new SellerVerificationRequiredError();
  }
}

export function sellerVerificationErrorResponse() {
  return {
    error:
      "Tu cuenta de vendedor debe ser aprobada por un administrador para publicar y cobrar",
    code: SELLER_VERIFICATION_REQUIRED,
  };
}
