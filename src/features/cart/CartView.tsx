"use client";

import Link from "next/link";

import { useCart } from "@/contexts/cart-context";
import { useDisplayPreferences } from "@/contexts/preferences-context";
import { CartLineItem } from "@/features/cart/components/CartLineItem";
import { CartViewSkeleton } from "@/features/cart/CartViewSkeleton";
import {
  countCartQuantity,
  resolveCartEntries,
  splitPurchasableEntries,
} from "@/lib/cart/resolve-cart";
import { useCartCatalog } from "@/lib/cart/use-cart-catalog";
import { resolveCheckoutCurrency } from "@/lib/checkout/checkout-currency";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getMaxOrderQuantity } from "@/lib/marketplace/listing-status";
import { convertFiatTotal } from "@/lib/fx/convert-price";
import { formatFiatPrice } from "@/lib/format-price";

export function CartView() {
  const { items, removeItem, updateQuantity } = useCart();
  const { preferences, rates } = useDisplayPreferences();
  const { catalog, loading, error } = useCartCatalog();
  const { entries } = resolveCartEntries(items, catalog);
  const { purchasable, unavailable } = splitPurchasableEntries(entries);

  const subtotal = purchasable.reduce(
    (sum, { listing, quantity }) => sum + listing.priceFiat.amount * quantity,
    0,
  );
  const checkoutCurrency = resolveCheckoutCurrency(preferences);
  const chargedTotal = convertFiatTotal(
    purchasable.map(({ listing, quantity }) => ({
      priceFiat: listing.priceFiat,
      quantity,
    })),
    checkoutCurrency,
    rates,
  );
  const displayTotal = convertFiatTotal(
    purchasable.map(({ listing, quantity }) => ({
      priceFiat: listing.priceFiat,
      quantity,
    })),
    preferences.fiatCurrency,
    rates,
  );
  const showDisplayNote =
    preferences.fiatCurrency !== checkoutCurrency ||
    Math.abs(displayTotal.amount - chargedTotal.amount) > 0.01;

  if (loading) {
    return <CartViewSkeleton />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-sc-text">Carrito</h1>
        <p className="mt-2 text-sc-text-muted">
          No pudimos cargar el catálogo. Inténtalo de nuevo en unos segundos.
        </p>
        <Button asChild className="mt-6">
          <Link href="/explorar">Explorar productos</Link>
        </Button>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-sc-text">Tu carrito está vacío</h1>
        <p className="mt-2 text-sc-text-muted">
          Explora productos y añade los que te interesen.
        </p>
        <Button asChild className="mt-6">
          <Link href="/explorar">Explorar marketplace</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Carrito</h1>
      <p className="mt-2 text-sc-text-muted">
        {countCartQuantity(entries)} artículo
        {countCartQuantity(entries) === 1 ? "" : "s"}
      </p>

      {purchasable.length > 1 && (
        <p
          role="status"
          className="mt-4 rounded-lg border border-sc-yellow/30 bg-sc-yellow/10 px-4 py-3 text-sm text-sc-yellow-text"
        >
          Solo puedes pagar un producto por pedido. En el checkout podrás elegir cuál
          comprar primero.
        </p>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {purchasable.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-sc-text">
                Listos para comprar
              </h2>
              {purchasable.map(({ listing, quantity }) => (
                <CartLineItem
                  key={listing.id}
                  listing={listing}
                  quantity={quantity}
                  maxQuantity={getMaxOrderQuantity(listing)}
                  onDecrease={() => updateQuantity(listing.id, quantity - 1)}
                  onIncrease={() =>
                    updateQuantity(
                      listing.id,
                      Math.min(quantity + 1, getMaxOrderQuantity(listing)),
                    )
                  }
                  onRemove={() => removeItem(listing.id)}
                />
              ))}
            </section>
          )}

          {unavailable.length > 0 && (
            <section className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-sc-text">No disponibles</h2>
                <p className="mt-1 text-sm text-sc-text-muted">
                  Borradores u otros productos que aún no se pueden pagar.
                </p>
              </div>
              {unavailable.map(({ listing, quantity }) => (
                <CartLineItem
                  key={listing.id}
                  listing={listing}
                  quantity={quantity}
                  maxQuantity={getMaxOrderQuantity(listing)}
                  unavailable
                  onDecrease={() => updateQuantity(listing.id, quantity - 1)}
                  onIncrease={() =>
                    updateQuantity(
                      listing.id,
                      Math.min(quantity + 1, getMaxOrderQuantity(listing)),
                    )
                  }
                  onRemove={() => removeItem(listing.id)}
                />
              ))}
            </section>
          )}
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Resumen</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            {purchasable.length > 0 ? (
              <>
                <div className="flex justify-between text-sc-text-muted">
                  <span>Subtotal catálogo</span>
                  <span>{formatFiatPrice({ amount: subtotal, currency: "EUR" })}</span>
                </div>
                <div className="flex justify-between text-sc-text-muted">
                  <span>Total estimado (tu moneda)</span>
                  <span>{formatFiatPrice(displayTotal)}</span>
                </div>
                {showDisplayNote && (
                  <p className="text-xs text-sc-text-muted">
                    En checkout se cobrará {formatFiatPrice(chargedTotal)} (
                    {formatFiatPrice({ amount: subtotal, currency: "EUR" })} en
                    catálogo).
                  </p>
                )}
                <div className="flex justify-between font-bold text-sc-text">
                  <span>Total checkout</span>
                  <span>{formatFiatPrice(chargedTotal)}</span>
                </div>
                <Button asChild className="w-full">
                  <Link href="/checkout">Ir al checkout</Link>
                </Button>
              </>
            ) : (
              <p className="text-sm text-sc-text-muted">
                No hay productos comprables en el carrito. Quita los borradores o espera
                a que estén activos.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
