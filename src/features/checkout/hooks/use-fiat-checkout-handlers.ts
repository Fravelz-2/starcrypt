"use client";

import { useAuth } from "@/contexts/auth-context";
import { useDisplayPreferences } from "@/contexts/preferences-context";
import { resolveCheckoutCurrency } from "@/lib/checkout/checkout-currency";
import { isCryptoEnabled } from "@/lib/crypto/enabled";
import { isMercadoPagoCheckoutCurrency } from "@/lib/payments/currency-routing";
import {
  buildOrderInput,
  computeCheckoutTotal,
  type FiatCheckoutState,
} from "@/features/checkout/lib/fiat-checkout-state";
import { getIdToken } from "@/lib/firebase/auth";
import { trackEvent } from "@/lib/analytics/events";
import type { Listing } from "@/types/marketplace";

type FiatCheckoutDispatch = React.Dispatch<{
  type: "patch";
  patch: Partial<FiatCheckoutState>;
}>;

export function useFiatCheckoutHandlers(
  items: { listing: Listing; quantity: number }[],
  dispatch: FiatCheckoutDispatch,
) {
  const { user } = useAuth();
  const { preferences, rates } = useDisplayPreferences();

  const { total, currency, totalEur } = computeCheckoutTotal(items, preferences, rates);
  const checkoutCurrency = resolveCheckoutCurrency(preferences);
  const latamCheckoutAvailable = isMercadoPagoCheckoutCurrency(checkoutCurrency);

  async function handleMercadoPago() {
    if (!user || items.length === 0) return;
    if (!latamCheckoutAvailable) {
      dispatch({
        type: "patch",
        patch: {
          error: isCryptoEnabled()
            ? "Mercado Pago solo está disponible para monedas LATAM. Cambia tu moneda en preferencias o paga con crypto."
            : "Mercado Pago solo está disponible para monedas LATAM. Cambia tu moneda en preferencias. Los pagos crypto están aplazados en 2026.",
        },
      });
      return;
    }

    dispatch({ type: "patch", patch: { loading: true, error: null } });
    trackEvent("checkout_started", { paymentType: "fiat", provider: "mercadopago" });

    const token = await getIdToken();
    const res = await fetch("/api/checkout/mercadopago/create-preference", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        order: buildOrderInput(items[0]!, preferences, rates),
        checkoutCurrency,
      }),
    });

    dispatch({ type: "patch", patch: { loading: false } });
    if (!res.ok) {
      dispatch({ type: "patch", patch: { error: "Mercado Pago no está disponible." } });
      return;
    }

    const data = (await res.json()) as { initPoint?: string };
    if (data.initPoint) window.location.href = data.initPoint;
  }

  return {
    total,
    totalEur,
    currency,
    checkoutCurrency,
    latamCheckoutAvailable,
    handleMercadoPago,
  };
}
