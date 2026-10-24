"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

import { useCart } from "@/contexts/cart-context";
import { useDisplayPreferences } from "@/contexts/preferences-context";
import { FiatCheckoutForm } from "@/features/checkout/FiatCheckoutForm";
import { CheckoutLegalGate } from "@/features/checkout/components/CheckoutLegalGate";
import { CheckoutSkeleton } from "@/features/checkout/CheckoutSkeleton";
import { computeCheckoutTotal } from "@/features/checkout/lib/fiat-checkout-state";
import { PermissionGate } from "@/features/auth/PermissionGate";
import { cn } from "@/lib/cn";
import { isCryptoEnabled } from "@/lib/crypto/enabled";
import { useCartCatalog } from "@/lib/cart/use-cart-catalog";
import { resolveCheckoutCurrency } from "@/lib/checkout/checkout-currency";
import { getMaxOrderQuantity } from "@/lib/marketplace/listing-status";
import { isCheckoutFiatCurrency } from "@/data/fiat-currencies";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatFiatPrice, formatCryptoPrice } from "@/lib/format-price";
import { convertListingPrice } from "@/lib/fx/convert-price";
import {
  calculatePlatformFee,
  calculateSellerAmount,
  PLATFORM_FEE_PERCENT,
} from "@/types/payment";
import type { PaymentMethod } from "@/types/marketplace";
import { MarketplaceScopeNote } from "@/features/payments/MarketplaceScopeNote";
import { VirtualBalancePayCard } from "@/features/checkout/components/VirtualBalancePayCard";
import { CreditCardIcon, WalletIcon } from "lucide-react";

const CryptoCheckoutForm = dynamic(
  () =>
    import("@/features/checkout/CryptoCheckoutForm").then((m) => m.CryptoCheckoutForm),
  { ssr: false },
);

function listingAccepts(methods: PaymentMethod[], tab: "fiat" | "crypto") {
  if (methods.includes("both")) return true;
  return methods.includes(tab);
}

type CheckoutViewProps = {
  assumeAuthenticated?: boolean;
};

export function CheckoutView({ assumeAuthenticated = false }: CheckoutViewProps) {
  const searchParams = useSearchParams();
  const listingSlug = searchParams.get("listing");
  const { items: cartItems } = useCart();
  const { preferences, rates } = useDisplayPreferences();
  const { catalog, loading, error } = useCartCatalog(true);

  const cartCheckoutItems = useMemo(() => {
    return cartItems
      .map((item) => {
        const listing = catalog.find((l) => l.id === item.listingId);
        return listing ? { listing, quantity: item.quantity } : null;
      })
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  }, [cartItems, catalog]);

  const checkoutItems = useMemo(() => {
    if (listingSlug) {
      const listing = catalog.find((l) => l.slug === listingSlug);
      if (!listing) return [];
      const cartItem = cartItems.find((item) => item.listingId === listing.id);
      const quantity = Math.min(cartItem?.quantity ?? 1, getMaxOrderQuantity(listing));
      return [{ listing, quantity }];
    }
    return cartCheckoutItems.length === 1 ? cartCheckoutItems : [];
  }, [listingSlug, cartCheckoutItems, catalog, cartItems]);

  const multiItemCart = !listingSlug && cartCheckoutItems.length > 1;

  const totalEur = checkoutItems.reduce(
    (sum, { listing, quantity }) => sum + listing.priceFiat.amount * quantity,
    0,
  );

  const checkoutCurrency = resolveCheckoutCurrency(preferences);
  const { total: chargedTotal } = useMemo(
    () => computeCheckoutTotal(checkoutItems, preferences, rates),
    [checkoutItems, preferences, rates],
  );

  const cryptoRuntimeOn = isCryptoEnabled();
  const showFiat = checkoutItems.every((item) =>
    listingAccepts(item.listing.paymentMethods, "fiat"),
  );
  const showCrypto =
    cryptoRuntimeOn &&
    checkoutItems.every((item) =>
      listingAccepts(item.listing.paymentMethods, "crypto"),
    );
  const defaultTab = showFiat ? "fiat" : showCrypto ? "crypto" : "fiat";

  const primaryListingDisplay = checkoutItems[0]
    ? convertListingPrice(checkoutItems[0].listing, preferences, rates)
    : null;
  const platformFee = calculatePlatformFee(chargedTotal);
  const sellerAmount = calculateSellerAmount(chargedTotal);
  const prefSupportsCheckout = isCheckoutFiatCurrency(preferences.fiatCurrency);

  if (loading) {
    return <CheckoutSkeleton />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-sc-text">Finalizar compra</h1>
        <p className="mt-2 text-sc-text-muted">
          No pudimos cargar el catálogo. Vuelve al carrito o explora productos.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/carrito">Volver al carrito</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/explorar">Explorar productos</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <PermissionGate
      permission="marketplace.buy"
      assumeAuthenticated={assumeAuthenticated}
      title="Rol de comprador requerido"
      description="Tu cuenta no tiene permiso para comprar. Activa el rol de comprador en preferencias de cuenta."
    >
      {multiItemCart ? (
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-sc-text">Finalizar compra</h1>
          <p className="mt-2 text-sc-text-muted">
            Por ahora solo puedes pagar un producto a la vez. Elige cuál quieres
            comprar:
          </p>
          <ul className="mt-8 space-y-4">
            {cartCheckoutItems.map(({ listing, quantity }) => (
              <li
                key={listing.id}
                className={cn(
                  "flex flex-col gap-3 rounded-lg border border-sc-border",
                  "bg-sc-surface p-4 sm:flex-row sm:items-center sm:justify-between",
                )}
              >
                <div>
                  <p className="font-medium text-sc-text">{listing.title}</p>
                  <p className="text-sm text-sc-text-muted">Cantidad: {quantity}</p>
                </div>
                <Button asChild>
                  <Link href={`/checkout?listing=${listing.slug}`}>
                    Pagar este producto
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
          <Button variant="secondary" asChild className="mt-6">
            <Link href="/carrito">Volver al carrito</Link>
          </Button>
        </div>
      ) : checkoutItems.length === 0 ? (
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-sc-text">Finalizar compra</h1>
          <p className="mt-2 text-sc-text-muted">No hay productos para pagar.</p>
          <Button asChild className="mt-6">
            <Link href="/explorar">Explorar productos</Link>
          </Button>
        </div>
      ) : (
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-sc-text" id="checkout-heading">
            Finalizar compra
          </h1>
          <p className="mt-2 text-sc-text-muted">
            {showCrypto
              ? "Elige cómo quieres pagar. El dinero virtual asignado está en la pestaña fiat."
              : "Pago con Mercado Pago o con dinero virtual asignado."}
          </p>

          <div
            className="mt-8 grid gap-8 lg:grid-cols-5"
            aria-labelledby="checkout-heading"
          >
            <div className="lg:col-span-3">
              <CheckoutLegalGate>
                {showCrypto ? (
                  <Tabs defaultValue={defaultTab} className="w-full">
                    <TabsList
                      className={`grid w-full ${showFiat && showCrypto ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}
                    >
                      {showFiat && (
                        <TabsTrigger value="fiat" className="gap-2">
                          <CreditCardIcon className="size-4 shrink-0" />
                          <span className="sm:hidden">Fiat</span>
                          <span className="hidden sm:inline">Fiat (LATAM)</span>
                        </TabsTrigger>
                      )}
                      <TabsTrigger value="crypto" className="gap-2">
                        <WalletIcon className="size-4 shrink-0" />
                        Crypto
                      </TabsTrigger>
                    </TabsList>
                    {showFiat && (
                      <TabsContent value="fiat" className="mt-4">
                        <FiatCheckoutForm items={checkoutItems} />
                      </TabsContent>
                    )}
                    <TabsContent value="crypto" className="mt-4">
                      <CryptoCheckoutForm items={checkoutItems} />
                    </TabsContent>
                  </Tabs>
                ) : showFiat ? (
                  <FiatCheckoutForm items={checkoutItems} />
                ) : (
                  <div
                    className={cn(
                      "rounded-lg border border-sc-border bg-sc-surface p-6",
                      "text-sm text-sc-text-muted",
                    )}
                  >
                    Este producto solo aceptaba pago crypto. Crypto está desactivado en
                    2026. Puedes pagar el precio del catálogo con el dinero virtual
                    asignado.
                    <div className="mt-4 grid gap-4">
                      <VirtualBalancePayCard
                        items={checkoutItems}
                        totalEur={totalEur}
                      />
                      <MarketplaceScopeNote />
                    </div>
                  </div>
                )}
              </CheckoutLegalGate>
            </div>

            <Card className="h-fit lg:col-span-2">
              <CardHeader>
                <CardTitle>Tu pedido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {checkoutItems.map(({ listing, quantity }) => (
                  <div key={listing.id} className="space-y-1 text-sm">
                    <p className="font-medium text-sc-text">{listing.title}</p>
                    <p className="text-sc-text-muted">Cantidad: {quantity}</p>
                    <p className="font-bold text-sc-text">
                      {formatFiatPrice({
                        amount: listing.priceFiat.amount * quantity,
                        currency: listing.priceFiat.currency,
                      })}
                    </p>
                  </div>
                ))}
                <div className="space-y-2 border-t border-sc-border pt-4">
                  <div className="flex justify-between text-sm text-sc-text-muted">
                    <span>Subtotal catálogo</span>
                    <span>
                      {formatFiatPrice({ amount: totalEur, currency: "EUR" })}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-sc-text-muted">
                    <span>Comisión plataforma ({PLATFORM_FEE_PERCENT}%)</span>
                    <span>
                      {formatFiatPrice({
                        amount: platformFee,
                        currency: checkoutCurrency,
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sc-text">
                    <span>Total a cobrar</span>
                    <span>
                      {formatFiatPrice({
                        amount: chargedTotal,
                        currency: checkoutCurrency,
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-sc-text-muted">
                    Se cobrará{" "}
                    {formatFiatPrice({
                      amount: chargedTotal,
                      currency: checkoutCurrency,
                    })}{" "}
                    (equivalente a{" "}
                    {formatFiatPrice({ amount: totalEur, currency: "EUR" })} según el
                    tipo del momento).
                  </p>
                  {!prefSupportsCheckout && (
                    <p className="text-xs text-sc-yellow-text">
                      Tu moneda preferida no admite pago fiat LATAM; cambia la moneda en
                      preferencias.
                    </p>
                  )}
                  {cryptoRuntimeOn && primaryListingDisplay?.secondaryCrypto && (
                    <p className="text-xs text-sc-yellow-text">
                      {primaryListingDisplay.cryptoIsEstimate ? "≈ " : ""}
                      {formatCryptoPrice(primaryListingDisplay.secondaryCrypto)}
                    </p>
                  )}
                  <p className="text-xs text-sc-text-muted">
                    El vendedor recibe{" "}
                    {formatFiatPrice({
                      amount: sellerAmount,
                      currency: checkoutCurrency,
                    })}{" "}
                    tras la comisión (liquidación en EUR).
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </PermissionGate>
  );
}
