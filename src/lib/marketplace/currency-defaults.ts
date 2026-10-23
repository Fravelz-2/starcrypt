import type { CryptoSymbol } from "@/data/crypto-currencies";
import { CRYPTO_CURRENCIES, isCryptoSymbol } from "@/data/crypto-currencies";
import type { FiatCurrency } from "@/data/fiat-currencies";
import { FIAT_CURRENCIES, isFiatCurrency } from "@/data/fiat-currencies";
import type { UserDisplayPreferences } from "@/types/user";

const DEFAULT_FIAT: FiatCurrency = "EUR";
const DEFAULT_CRYPTO: CryptoSymbol = "USDT";

export const DEFAULT_DISPLAY_PREFERENCES: UserDisplayPreferences = {
  fiatCurrency: DEFAULT_FIAT,
  cryptoSymbol: DEFAULT_CRYPTO,
};

export function normalizeDisplayPreferences(
  preferences?: Partial<UserDisplayPreferences> | null,
): UserDisplayPreferences {
  const fiat = preferences?.fiatCurrency;
  const crypto = preferences?.cryptoSymbol;
  return {
    fiatCurrency: isFiatCurrency(fiat ?? "") ? (fiat as FiatCurrency) : DEFAULT_FIAT,
    cryptoSymbol: isCryptoSymbol(crypto ?? "")
      ? (crypto as CryptoSymbol)
      : DEFAULT_CRYPTO,
  };
}

export function fiatOptionLabel(code: FiatCurrency): string {
  const meta = FIAT_CURRENCIES.find((c) => c.code === code);
  if (!meta) return code;
  return `${meta.name} (${meta.code})`;
}

export function cryptoOptionLabel(symbol: CryptoSymbol): string {
  const meta = CRYPTO_CURRENCIES.find((c) => c.symbol === symbol);
  if (!meta) return symbol;
  return `${meta.name} (${meta.symbol})`;
}
