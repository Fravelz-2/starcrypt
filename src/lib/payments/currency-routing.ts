import {
  isCheckoutFiatCurrency,
  type CheckoutFiatCurrency,
  type FiatCurrency,
} from "@/data/fiat-currencies";
import type { FiatPaymentProvider } from "@/types/payment";

const LATAM_CHECKOUT_CURRENCIES: CheckoutFiatCurrency[] = [
  "MXN",
  "ARS",
  "COP",
  "CLP",
  "PEN",
  "BRL",
  "UYU",
];

const PREFERRED_PROVIDER: Partial<Record<CheckoutFiatCurrency, FiatPaymentProvider>> = {
  MXN: "mercadopago",
  ARS: "mercadopago",
  COP: "mercadopago",
  CLP: "mercadopago",
  PEN: "mercadopago",
  BRL: "mercadopago",
  UYU: "mercadopago",
};

/** Mercado Pago site IDs by currency (used to pick access token env). */
export const MP_SITE_BY_CURRENCY: Partial<Record<CheckoutFiatCurrency, string>> = {
  ARS: "MLA",
  MXN: "MLM",
  COP: "MCO",
  CLP: "MLC",
  PEN: "MPE",
  UYU: "MLU",
  BRL: "MLB",
};

export function resolveCheckoutCurrency(
  preferred: FiatCurrency | undefined,
): CheckoutFiatCurrency {
  if (preferred && isCheckoutFiatCurrency(preferred)) return preferred;
  return "MXN";
}

export function getPreferredProvider(
  currency: CheckoutFiatCurrency,
): FiatPaymentProvider {
  return PREFERRED_PROVIDER[currency] ?? "mercadopago";
}

export function isMercadoPagoCheckoutCurrency(currency: CheckoutFiatCurrency): boolean {
  return getPreferredProvider(currency) === "mercadopago";
}

export function isLatamCheckoutCurrency(
  currency: string,
): currency is CheckoutFiatCurrency {
  return LATAM_CHECKOUT_CURRENCIES.includes(currency as CheckoutFiatCurrency);
}

export function getMercadoPagoCurrencyId(currency: CheckoutFiatCurrency): string {
  return currency;
}
