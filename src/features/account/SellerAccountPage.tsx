"use client";

import Link from "next/link";

import { draftListingsMessage } from "@/features/account/draft-listings-message";
import { useAuth } from "@/contexts/auth-context";
import { useUserListings } from "@/contexts/listings-context";
import { useOrders } from "@/contexts/orders-context";
import { UserListingRow } from "@/features/seller/UserListingRow";
import { OrderStatusBadge } from "@/features/orders/OrderStatusBadge";
import { PermissionGate } from "@/features/auth/PermissionGate";
import { resolveUserSellerId } from "@/lib/marketplace/resolve-user-seller-id";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  ResponsiveCardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatFiatPrice } from "@/lib/format-price";
import type { Listing } from "@/types/marketplace";

function countByStatus(listings: Listing[], status: Listing["status"]) {
  return listings.filter((listing) => listing.status === status).length;
}

export function SellerAccountPage() {
  const { user, isLoading } = useAuth();
  const { getListingsBySellerId } = useUserListings();
  const { getSellerOrders } = useOrders();

  if (isLoading) {
    return <p className="text-sm text-sc-text-muted">Cargando…</p>;
  }

  if (!user) {
    return (
      <div className="rounded-lg border border-sc-border bg-sc-surface p-8 text-center">
        <h2 className="text-xl font-semibold text-sc-text">Cuenta vendedor</h2>
        <p className="mt-2 text-sm text-sc-text-muted">
          Inicia sesión para gestionar tus ventas.
        </p>
      </div>
    );
  }

  const sellerId = resolveUserSellerId(user);
  const listings = getListingsBySellerId(sellerId);
  const orders = getSellerOrders(sellerId);
  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.amountFiat * o.quantity, 0);

  const draftCount = countByStatus(listings, "draft");
  const activeCount = countByStatus(listings, "active");
  const pendingCount = countByStatus(listings, "pending");

  return (
    <PermissionGate permission="marketplace.sell" title="Rol de vendedor requerido">
      <div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-sc-text">Cuenta vendedor</h2>
            <p className="mt-2 text-sm text-sc-text-muted">
              Gestiona listings y ventas de {user.name}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild>
              <Link href="/panel/publicaciones">Ver publicaciones</Link>
            </Button>
            <Button asChild>
              <Link href="/vender">Nueva publicación</Link>
            </Button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Publicaciones</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-sc-yellow-text">
                {listings.length}
              </p>
              <p className="mt-1 text-xs text-sc-text-muted">Total en tu catálogo</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Borradores</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-sc-text">{draftCount}</p>
              <p className="mt-1 text-xs text-sc-text-muted">Visibles, no comprables</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Activos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-sc-positive">{activeCount}</p>
              {pendingCount > 0 && (
                <p className="mt-1 text-xs text-sc-text-muted">
                  +{pendingCount} en revisión
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Ventas</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-sc-text">{orders.length}</p>
              <p className="mt-1 text-xs text-sc-text-muted">
                Ingresos: {formatFiatPrice({ amount: revenue, currency: "EUR" })}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-10 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-sc-text">Mis publicaciones</h2>
              <p className="text-sm text-sc-text-muted">
                {draftListingsMessage(draftCount)}
              </p>
            </div>
          </div>

          {listings.length === 0 ? (
            <p className="text-sc-text-muted">
              Sin publicaciones aún. Crea tu primer producto.
            </p>
          ) : (
            <div className="space-y-4">
              {listings.slice(0, 6).map((listing) => (
                <UserListingRow key={listing.id} listing={listing} />
              ))}
              {listings.length > 6 && (
                <Button variant="outline" asChild className="w-full sm:w-auto">
                  <Link href="/panel/publicaciones">
                    Ver las {listings.length} publicaciones
                  </Link>
                </Button>
              )}
            </div>
          )}
        </div>

        <div className="mt-10 space-y-4">
          <h2 className="text-lg font-semibold text-sc-text" id="seller-paid-heading">
            Pedidos pagados
          </h2>
          {orders.filter((o) => o.status === "paid").length === 0 ? (
            <p className="text-sc-text-muted" role="status">
              Sin pedidos pagados aún. Tras un checkout Mercado Pago exitoso aparecerán
              aquí.
            </p>
          ) : (
            orders
              .filter((o) => o.status === "paid")
              .slice(0, 5)
              .map((order) => (
                <Card key={order.id}>
                  <ResponsiveCardHeader className="sm:items-start">
                    <div>
                      <CardTitle className="text-base">{order.listingTitle}</CardTitle>
                      <CardDescription>
                        {formatFiatPrice({
                          amount: order.amountFiat * order.quantity,
                          currency: order.currencyFiat,
                        })}{" "}
                        · Pedido {order.id}
                      </CardDescription>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </ResponsiveCardHeader>
                </Card>
              ))
          )}
          <Button variant="outline" asChild className="w-full sm:w-auto">
            <Link href="/panel/ventas">Ver todas las ventas</Link>
          </Button>
        </div>
      </div>
    </PermissionGate>
  );
}
