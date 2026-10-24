"use client";

import { useReducer } from "react";
import { CreditCardIcon, LoaderIcon } from "lucide-react";

import { useDisplayPreferences } from "@/contexts/preferences-context";
import { CheckoutFeeSummary } from "@/features/checkout/components/CheckoutFeeSummary";
import { CheckoutProtectionNotice } from "@/features/checkout/components/CheckoutProtectionNotice";
import { VirtualBalancePayCard } from "@/features/checkout/components/VirtualBalancePayCard";
import { MarketplaceScopeNote } from "@/features/payments/MarketplaceScopeNote";
import { useFiatCheckoutHandlers } from "@/features/checkout/hooks/use-fiat-checkout-handlers";
import {
  fiatCheckoutReducer,
  initialFiatCheckoutState,
} from "@/features/checkout/lib/fiat-checkout-state";
import { isCheckoutFiatCurrency } from "@/data/fiat-currencies";
import { isCryptoEnabled } from "@/lib/crypto/enabled";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { isMercadoPagoConfigured } from "@/lib/mercadopago";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { calculatePlatformFee, calculateSellerAmount } from "@/types/payment";
import { formatFiatPrice } from "@/lib/format-price";
import type { Listing } from "@/types/marketplace";

type FiatCheckoutFormProps = {
  items: { listing: Listing; quantity: number }[];
};

export function FiatCheckoutForm({ items }: FiatCheckoutFormProps) {
  const { preferences } = useDisplayPreferences();
  const [checkout, dispatch] = useReducer(
    fiatCheckoutReducer,
    initialFiatCheckoutState,
  );
  const { loading, error } = checkout;

  const {
    total,
    totalEur,
    currency,
    checkoutCurrency,
    latamCheckoutAvailable,
    handleMercadoPago,
  } = useFiatCheckoutHandlers(items, dispatch);

  const platformFee = calculatePlatformFee(total);
  const sellerAmount = calculateSellerAmount(total);
  const firebaseReady = isFirebaseConfigured();
  const mercadoPagoReady =
    firebaseReady &&
    isMercadoPagoConfigured(checkoutCurrency) &&
    latamCheckoutAvailable;
  const preferredSupportsFiat = isCheckoutFiatCurrency(preferences.fiatCurrency);
  const cryptoOn = isCryptoEnabled();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCardIcon className="size-5" />
          Pago fiat (LATAM)
        </CardTitle>
        <CardDescription>
          Mercado Pago para compradores en México, Argentina, Colombia, Chile, Perú,
          Brasil y Uruguay. Cobro en {formatFiatPrice({ amount: total, currency })} (
          {formatFiatPrice({ amount: totalEur, currency: "EUR" })} en catálogo).
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {!preferredSupportsFiat && (
          <p
            role="status"
            className={[
              "rounded-lg border border-sc-yellow/30 bg-sc-yellow/10",
              "px-4 py-3 text-sm text-sc-yellow-text",
            ].join(" ")}
          >
            {cryptoOn
              ? `Tu moneda preferida (${preferences.fiatCurrency}) no admite pago fiat. Cambia a una moneda LATAM en preferencias o usa la pestaña Crypto.`
              : `Tu moneda preferida (${preferences.fiatCurrency}) no admite pago fiat LATAM. Cambia a una moneda LATAM en preferencias. Los pagos crypto están aplazados en 2026.`}
          </p>
        )}

        {!firebaseReady ? (
          <p
            role="status"
            className={[
              "rounded-lg border border-sc-yellow/30 bg-sc-yellow/10",
              "px-4 py-3 text-sm text-sc-yellow-text",
            ].join(" ")}
          >
            Pago fiat no disponible: configura Firebase para habilitar checkout.
          </p>
        ) : mercadoPagoReady ? (
          <Button
            id="checkout-pay-mp"
            className="w-full"
            onClick={() => void handleMercadoPago()}
            disabled={loading}
            aria-busy={loading}
            aria-describedby={error ? "checkout-fiat-error" : "checkout-fiat-hint"}
          >
            {loading ? (
              <>
                <LoaderIcon className="size-4 animate-spin" aria-hidden />
                Redirigiendo a Mercado Pago...
              </>
            ) : (
              `Pagar con Mercado Pago — ${formatFiatPrice({ amount: total, currency })}`
            )}
          </Button>
        ) : (
          <p
            role="status"
            className={[
              "rounded-lg border border-sc-yellow/30 bg-sc-yellow/10",
              "px-4 py-3 text-sm text-sc-yellow-text",
            ].join(" ")}
          >
            {cryptoOn
              ? `Mercado Pago no está disponible para ${checkoutCurrency}. Faltan las llaves en el servidor. Puedes pagar con el dinero virtual asignado, o con crypto.`
              : `Mercado Pago no está disponible para ${checkoutCurrency}. Faltan las llaves en el servidor. Puedes pagar con el dinero virtual asignado.`}
          </p>
        )}

        <VirtualBalancePayCard items={items} totalEur={totalEur} />
        <MarketplaceScopeNote />

        <CheckoutProtectionNotice variant="fiat" />

        <CheckoutFeeSummary
          total={total}
          platformFee={platformFee}
          sellerAmount={sellerAmount}
          currency={currency}
        />

        <p id="checkout-fiat-hint" className="sr-only">
          El monto cobrado lo fija el servidor desde el catálogo. Al continuar serás
          redirigido a Mercado Pago.
        </p>

        {error && (
          <p
            id="checkout-fiat-error"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            className="text-sm text-sc-negative"
          >
            {error}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
