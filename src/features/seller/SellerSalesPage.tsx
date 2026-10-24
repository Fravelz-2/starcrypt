"use client";

import Link from "next/link";

import { useAuth } from "@/contexts/auth-context";
import { useOrders } from "@/contexts/orders-context";
import { EscrowOrderActions } from "@/features/escrow/EscrowOrderActions";
import { OrderStatusBadge } from "@/features/orders/OrderStatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isCryptoEnabled } from "@/lib/crypto/enabled";
import { formatFiatPrice } from "@/lib/format-price";
import { normalizeOrderStatus } from "@/lib/orders/transitions";
import type { Order } from "@/types/order";

function orderTotal(order: Order) {
  return order.amountFiat * order.quantity;
}

export function SellerSalesPage() {
  const { user, isLoading } = useAuth();
  const { getSellerOrders, updateOrderStatus } = useOrders();
  const cryptoOn = isCryptoEnabled();

  if (isLoading) {
    return <p className="px-4 py-16 text-center text-sc-text-muted">Cargando…</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-sc-text">Ventas</h1>
        <p className="mt-2 text-sc-text-muted">Inicia sesión para ver tus ventas.</p>
      </div>
    );
  }

  const orders = getSellerOrders(user.sellerId ?? user.id);
  const paidOrders = orders.filter((o) => normalizeOrderStatus(o.status) === "paid");
  const otherOrders = orders.filter((o) => normalizeOrderStatus(o.status) !== "paid");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Ventas</h1>
      <p className="mt-2 text-sc-text-muted">
        {orders.length} pedidos recibidos · {paidOrders.length} pagados
      </p>

      <section className="mt-10" aria-labelledby="paid-orders-heading">
        <h2 id="paid-orders-heading" className="text-xl font-semibold text-sc-text">
          Pedidos pagados
        </h2>
        <p className="mt-1 text-sm text-sc-text-muted">
          Listos para marcar como enviados tras Mercado Pago o dinero virtual.
        </p>

        {paidOrders.length === 0 ? (
          <p className="mt-4 text-sc-text-muted" role="status">
            Aún no hay pedidos pagados. Cuando un comprador complete el checkout fiat,
            aparecerán aquí.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-sc-border text-sc-text-muted">
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Producto
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Total
                  </th>
                  <th scope="col" className="py-2 pr-4 font-medium">
                    Estado
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {paidOrders.map((order) => (
                  <tr key={order.id} className="border-b border-sc-border/60">
                    <td className="py-3 pr-4 text-sc-text">
                      <span className="font-medium">{order.listingTitle}</span>
                      <span className="mt-0.5 block text-xs text-sc-text-muted">
                        Pedido {order.id}
                        {order.paymentRail === "virtual" ? " · Dinero virtual" : ""}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-sc-text">
                      {formatFiatPrice({
                        amount: orderTotal(order),
                        currency: order.currencyFiat,
                      })}
                    </td>
                    <td className="py-3 pr-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          onClick={() => updateOrderStatus(order.id, "shipped")}
                        >
                          Marcar enviado
                        </Button>
                        {order.disputeId && (
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/cuenta/disputas/${order.disputeId}`}>
                              Ver disputa
                            </Link>
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {otherOrders.length > 0 && (
        <section className="mt-12" aria-labelledby="other-orders-heading">
          <h2 id="other-orders-heading" className="text-xl font-semibold text-sc-text">
            Otros pedidos
          </h2>
          <div className="mt-4 space-y-4">
            {otherOrders.map((order) => (
              <Card key={order.id}>
                <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <CardTitle className="text-base">{order.listingTitle}</CardTitle>
                    <CardDescription>
                      {formatFiatPrice({
                        amount: orderTotal(order),
                        currency: order.currencyFiat,
                      })}{" "}
                      · Pedido {order.id}
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <OrderStatusBadge status={order.status} />
                    {order.disputeId && (
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/cuenta/disputas/${order.disputeId}`}>
                          Ver disputa
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardHeader>
                {cryptoOn && order.paymentType === "crypto" && (
                  <div className="px-6 pb-4">
                    <EscrowOrderActions order={order} viewAs="seller" />
                  </div>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {orders.length === 0 && (
        <p className="mt-10 text-sc-text-muted" role="status">
          Sin ventas aún.
        </p>
      )}

      <Button asChild variant="secondary" className="mt-8">
        <Link href="/panel">Volver al panel</Link>
      </Button>
    </div>
  );
}
