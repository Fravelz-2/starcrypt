/**
 * Feature flag for crypto / wallet / escrow runtime.
 * Default: off (fiat Mercado Pago only for 2026 demos).
 * Enable with NEXT_PUBLIC_CRYPTO_ENABLED=true.
 */
export function isCryptoEnabled(): boolean {
  return process.env.NEXT_PUBLIC_CRYPTO_ENABLED === "true";
}
