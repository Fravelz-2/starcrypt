import { describe, expect, it } from "vitest";

import {
  getPreferredProvider,
  isLatamCheckoutCurrency,
  isMercadoPagoCheckoutCurrency,
  resolveCheckoutCurrency,
} from "@/lib/payments/currency-routing";

describe("resolveCheckoutCurrency", () => {
  it("keeps supported LATAM checkout currencies", () => {
    expect(resolveCheckoutCurrency("MXN")).toBe("MXN");
    expect(resolveCheckoutCurrency("ARS")).toBe("ARS");
  });

  it("falls back to MXN for unsupported fiat codes", () => {
    expect(resolveCheckoutCurrency("EUR")).toBe("MXN");
    expect(resolveCheckoutCurrency("USD")).toBe("MXN");
    expect(resolveCheckoutCurrency(undefined)).toBe("MXN");
  });
});

describe("checkout providers", () => {
  it("routes LATAM currencies to Mercado Pago", () => {
    expect(getPreferredProvider("ARS")).toBe("mercadopago");
    expect(isMercadoPagoCheckoutCurrency("CLP")).toBe(true);
    expect(isLatamCheckoutCurrency("BRL")).toBe(true);
  });

  it("does not treat EUR as a LATAM checkout currency", () => {
    expect(isLatamCheckoutCurrency("EUR")).toBe(false);
    expect(resolveCheckoutCurrency("EUR")).toBe("MXN");
  });
});
