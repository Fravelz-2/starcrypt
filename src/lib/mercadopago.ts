import { MercadoPagoConfig, Payment, Preference } from "mercadopago";

import type { CheckoutFiatCurrency } from "@/data/fiat-currencies";
import { MP_SITE_BY_CURRENCY } from "@/lib/payments/currency-routing";

export function isMercadoPagoConfigured(currency?: CheckoutFiatCurrency) {
  if (currency) {
    return Boolean(getMercadoPagoAccessToken(currency));
  }
  return Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);
}

function getMercadoPagoAccessToken(
  currency?: CheckoutFiatCurrency,
): string | undefined {
  if (currency) {
    const site = MP_SITE_BY_CURRENCY[currency];
    if (site) {
      const siteToken = process.env[`MERCADOPAGO_ACCESS_TOKEN_${site}`];
      if (siteToken) return siteToken;
    }
  }
  return process.env.MERCADOPAGO_ACCESS_TOKEN;
}

function getMercadoPagoClient(currency?: CheckoutFiatCurrency) {
  const accessToken = getMercadoPagoAccessToken(currency);
  if (!accessToken) {
    throw new Error("MERCADOPAGO_ACCESS_TOKEN no configurada.");
  }
  return new MercadoPagoConfig({ accessToken });
}

export function getMercadoPagoPreference(currency?: CheckoutFiatCurrency) {
  return new Preference(getMercadoPagoClient(currency));
}

export function getMercadoPagoPayment(currency?: CheckoutFiatCurrency) {
  return new Payment(getMercadoPagoClient(currency));
}
