import { getFiatCurrencyMeta, FIAT_CURRENCIES } from "@/data/fiat-currencies";
import type { FiatCurrency, PriceCrypto, PriceFiat } from "@/types/marketplace";

function buildFiatFormatter(currency: string, decimals: number): Intl.NumberFormat {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals === 0 ? 0 : undefined,
    maximumFractionDigits: decimals,
  });
}

const formatterCache = new Map<string, Intl.NumberFormat>(
  FIAT_CURRENCIES.map((meta) => [
    meta.code,
    buildFiatFormatter(meta.code, meta.decimals),
  ]),
);

export function getCurrencyDecimals(currency: FiatCurrency | string): number {
  return getFiatCurrencyMeta(currency)?.decimals ?? 2;
}

function getFiatFormatter(currency: FiatCurrency | string): Intl.NumberFormat {
  const cached = formatterCache.get(currency);
  if (cached) return cached;

  const decimals = getCurrencyDecimals(currency);
  const formatter = buildFiatFormatter(currency, decimals);
  formatterCache.set(currency, formatter);
  return formatter;
}

export function formatFiatPrice(
  price: PriceFiat | { amount: number; currency: string },
): string {
  try {
    return getFiatFormatter(price.currency).format(price.amount);
  } catch {
    return `${price.amount.toFixed(2)} ${price.currency}`;
  }
}

export function formatCryptoPrice(price: PriceCrypto): string {
  const decimals =
    price.symbol === "BTC"
      ? 6
      : price.symbol === "ETH"
        ? 4
        : price.symbol === "USDT" || price.symbol === "USDC"
          ? 2
          : 4;
  return `${price.amount.toFixed(decimals)} ${price.symbol}`;
}

export function formatPriceChange(change?: number): string | null {
  if (change === undefined || change === 0) return null;
  const sign = change > 0 ? "+" : "";
  return `${sign}${change.toFixed(2)}%`;
}
