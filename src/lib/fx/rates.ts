import {
  COINGECKO_ID_BY_SYMBOL,
  CRYPTO_CURRENCIES,
  type CryptoSymbol,
} from "@/data/crypto-currencies";
import { FIAT_CURRENCIES, getFiatCurrencyMeta } from "@/data/fiat-currencies";
import type { FiatCurrency } from "@/data/fiat-currencies";

/** Rates are EUR-based: 1 EUR = X units of target currency/crypto. */
export type FxRates = {
  updatedAt: string;
  eurToFiat: Record<string, number>;
  eurToCrypto: Record<CryptoSymbol, number>;
};

const FALLBACK_EUR_TO_FIAT: Record<string, number> = {
  EUR: 1,
  USD: 1.08,
  MXN: 18.5,
  ARS: 1050,
  COP: 4200,
  CLP: 980,
  PEN: 4.05,
  BRL: 5.4,
  UYU: 42,
  BOB: 7.5,
  PYG: 7900,
  CRC: 590,
  GTQ: 8.4,
  DOP: 63,
  HNL: 27,
  NIO: 39,
  PAB: 1.08,
  VES: 45,
  CUP: 27,
};

function buildFallbackCrypto(): Record<CryptoSymbol, number> {
  const rates = {} as Record<CryptoSymbol, number>;
  for (const c of CRYPTO_CURRENCIES) {
    switch (c.symbol) {
      case "USDT":
      case "USDC":
        rates[c.symbol] = 1.08;
        break;
      case "BTC":
        rates[c.symbol] = 0.000015;
        break;
      case "ETH":
        rates[c.symbol] = 0.00032;
        break;
      case "BNB":
        rates[c.symbol] = 0.0016;
        break;
      case "SOL":
        rates[c.symbol] = 0.0065;
        break;
      case "XRP":
        rates[c.symbol] = 0.42;
        break;
      case "DOGE":
        rates[c.symbol] = 4.2;
        break;
      case "TRX":
        rates[c.symbol] = 3.8;
        break;
      case "MATIC":
        rates[c.symbol] = 2.1;
        break;
      default:
        rates[c.symbol as CryptoSymbol] = 1;
    }
  }
  return rates;
}

export const FALLBACK_FX_RATES: FxRates = {
  updatedAt: new Date(0).toISOString(),
  eurToFiat: FALLBACK_EUR_TO_FIAT,
  eurToCrypto: buildFallbackCrypto(),
};

const CACHE_TTL_MS = 10 * 60 * 1000;
let memoryCache: { rates: FxRates; expiresAt: number } | null = null;

type FrankfurterResponse = {
  rates?: Record<string, number>;
};

type CoinGeckoPriceResponse = Record<string, { eur?: number }>;

async function fetchFrankfurterRates(): Promise<Record<string, number>> {
  const targets: string[] = [];
  for (const currency of FIAT_CURRENCIES) {
    if (currency.code !== "EUR") targets.push(currency.code);
  }
  const url = `https://api.frankfurter.dev/v1/latest?from=EUR&to=${targets.join(",")}`;
  const res = await fetch(url, { next: { revalidate: 600 } });
  if (!res.ok) throw new Error("No se pudieron obtener tipos fiat");

  const data = (await res.json()) as FrankfurterResponse;
  return { EUR: 1, ...(data.rates ?? {}) };
}

async function fetchCoinGeckoCryptoRates(): Promise<Record<CryptoSymbol, number>> {
  const ids = CRYPTO_CURRENCIES.map((c) => COINGECKO_ID_BY_SYMBOL[c.symbol]).join(",");
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=eur`;
  const res = await fetch(url, { next: { revalidate: 600 } });
  if (!res.ok) throw new Error("No se pudieron obtener tipos crypto");

  const data = (await res.json()) as CoinGeckoPriceResponse;
  const rates = {} as Record<CryptoSymbol, number>;

  for (const c of CRYPTO_CURRENCIES) {
    const id = COINGECKO_ID_BY_SYMBOL[c.symbol];
    const eurPrice = data[id]?.eur;
    if (!eurPrice || eurPrice <= 0) {
      rates[c.symbol] = FALLBACK_FX_RATES.eurToCrypto[c.symbol];
    } else {
      rates[c.symbol] = 1 / eurPrice;
    }
  }

  return rates;
}

async function fetchLiveRates(): Promise<FxRates> {
  const [eurToFiat, eurToCrypto] = await Promise.all([
    fetchFrankfurterRates(),
    fetchCoinGeckoCryptoRates(),
  ]);

  return {
    updatedAt: new Date().toISOString(),
    eurToFiat,
    eurToCrypto,
  };
}

export async function getFxRates(): Promise<FxRates> {
  const now = Date.now();
  if (memoryCache && memoryCache.expiresAt > now) {
    return memoryCache.rates;
  }

  try {
    const rates = await fetchLiveRates();
    memoryCache = { rates, expiresAt: now + CACHE_TTL_MS };
    return rates;
  } catch {
    return memoryCache?.rates ?? FALLBACK_FX_RATES;
  }
}

export function getEurToFiatRate(code: string, rates: FxRates): number {
  if (code === "EUR") return 1;
  return rates.eurToFiat[code] ?? FALLBACK_EUR_TO_FIAT[code] ?? 1;
}

export function toEurAmount(
  amount: number,
  currency: FiatCurrency | string,
  rates: FxRates,
): number {
  const rate = getEurToFiatRate(currency, rates);
  if (rate <= 0) return amount;
  return amount / rate;
}

export function fromEurAmount(
  amountEur: number,
  currency: FiatCurrency | string,
  rates: FxRates,
): number {
  return amountEur * getEurToFiatRate(currency, rates);
}

export function eurToCrypto(
  amountEur: number,
  symbol: CryptoSymbol,
  rates: FxRates,
): number {
  const rate = rates.eurToCrypto[symbol] ?? FALLBACK_FX_RATES.eurToCrypto[symbol] ?? 1;
  return amountEur * rate;
}

export function roundFiatAmount(
  amount: number,
  currency: FiatCurrency | string,
): number {
  const decimals = getFiatCurrencyMeta(currency)?.decimals ?? 2;
  if (decimals === 0) return Math.round(amount);
  const factor = 10 ** decimals;
  return Math.round(amount * factor) / factor;
}
