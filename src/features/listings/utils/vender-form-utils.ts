import type { PaymentMethod } from "@/types/marketplace";

export function parseCryptoInput(
  value: string,
): { amount: number; symbol: "BTC" | "ETH" | "USDT" | "USDC" } | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const match = trimmed.match(/^([\d.]+)\s*(BTC|ETH|USDT|USDC)$/i);
  if (!match) return undefined;
  return {
    amount: parseFloat(match[1] ?? "0"),
    symbol: (match[2]?.toUpperCase() ?? "USDT") as "BTC" | "ETH" | "USDT" | "USDC",
  };
}

export function parsePaymentMethods(value: string): PaymentMethod[] {
  if (value === "fiat") return ["fiat"];
  if (value === "crypto") return ["crypto"];
  return ["fiat", "crypto"];
}

export function formatPaymentMethodValue(methods: PaymentMethod[]): string {
  const hasFiat = methods.includes("fiat");
  const hasCrypto = methods.includes("crypto");
  if (hasFiat && hasCrypto) return "both";
  if (hasCrypto) return "crypto";
  return "fiat";
}

export function formatCryptoInput(price?: { amount: number; symbol: string }): string {
  if (!price) return "";
  return `${price.amount} ${price.symbol}`;
}
