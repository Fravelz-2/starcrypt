"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "@/contexts/auth-context";
import { useOrders } from "@/contexts/orders-context";
import { DisputeOpenDialog } from "@/features/disputes/DisputeOpenDialog";
import { SellerReviewDialog } from "@/features/account/components/SellerReviewDialog";
import { EscrowOrderActions } from "@/features/escrow/EscrowOrderActions";
import { OrderStatusBadge } from "@/features/orders/OrderStatusBadge";
import { PermissionGate } from "@/features/auth/PermissionGate";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  ResponsiveCardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatFiatPrice } from "@/lib/format-price";
import { canBuyerOpenDispute } from "@/lib/disputes/eligibility";
import { canBuyerReviewOrder } from "@/lib/marketplace/review-eligibility";
import {
  fetchReviewedOrderIds,
  submitSellerReview,
} from "@/lib/marketplace/submit-seller-review";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import type { Order } from "@/types/order";
import { useCallback, useEffect, useState } from "react";

function canConfirmDelivery(order: Order): boolean {
  return order.status === "shipped" && !order.disputeId;
}

function canOpenDisputeUi(order: Order): boolean {
  if (order.disputeId) return false;
  return canBuyerOpenDispute(order, null).ok;
}

export function BuyerAccountPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { getBuyerOrders, updateOrderStatus } = useOrders();
  const [reviewedOrderIds, setReviewedOrderIds] = useState<Set<string>>(new Set());
  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);

  useEffect(() => {
    if (!user || !isFirebaseConfigured()) return;
    void fetchReviewedOrderIds().then((orderIds) => {
      setReviewedOrderIds(new Set(orderIds));
    });
  }, [user]);

  const handleSubmitReview = useCallback(
    async (input: { orderId: string; rating: number; comment?: string }) => {
      if (!reviewOrder) return;
      await submitSellerReview(reviewOrder.sellerId, input);
      setReviewedOrderIds((prev) => new Set([...prev, input.orderId]));
    },
    [reviewOrder],
  );

  if (authLoading) {
    return <p className="text-sm text-sc-text-muted">Cargando…</p>;
  }

  if (!user) {
    return (
      <div className="rounded-lg border border-sc-border bg-sc-surface p-8 text-center">
        <h2 className="text-xl font-semibold text-sc-text">Mis compras</h2>
        <p className="mt-2 text-sm text-sc-text-muted">
          Inicia sesión para ver tus pedidos.
        </p>
      </div>
    );
  }

  const orders = getBuyerOrders(user.id);
  const active = orders.filter((o) => !["delivered", "cancelled"].includes(o.status));

  return (
    <PermissionGate permission="marketplace.buy" title="Rol de comprador requerido">
      <div>
        <h2 className="text-xl font-semibold text-sc-text">Mis compras</h2>
        <p className="mt-2 text-sm text-sc-text-muted">
          Hola, {user.name}. Aquí están tus pedidos.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Pedidos activos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-sc-yellow-text">{active.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Compras totales</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-sc-text">{orders.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Entregados</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-sc-positive">
                {orders.filter((o) => o.status === "delivered").length}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-10 space-y-4">
          <h2 className="text-lg font-semibold text-sc-text">Historial de pedidos</h2>
          {orders.length === 0 ? (
            <p className="text-sc-text-muted">
              Aún no tienes pedidos. Explora el marketplace.
            </p>
          ) : (
            orders.map((order) => (
              <Card key={order.id}>
                <ResponsiveCardHeader className="sm:items-start">
                  <div>
                    <CardTitle className="text-base">
                      <Link
                        href={`/producto/${order.listingSlug}`}
                        className="hover:text-sc-yellow-text"
                      >
                        {order.listingTitle}
                      </Link>
                    </CardTitle>
                    <CardDescription>
                      {formatFiatPrice({
                        amount: order.amountFiat,
                        currency: order.currencyFiat,
                      })}{" "}
                      · Cantidad: {order.quantity}
                      {order.paymentRail === "virtual" ? " · Dinero virtual" : ""}
                    </CardDescription>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </ResponsiveCardHeader>
                {order.paymentType === "crypto" && (
                  <div className="px-6 pb-4">
                    <EscrowOrderActions order={order} viewAs="buyer" />
                  </div>
                )}
                <div className="flex flex-wrap gap-2 px-6 pb-4">
                  {canConfirmDelivery(order) && (
                    <Button
                      size="sm"
                      onClick={() => void updateOrderStatus(order.id, "delivered")}
                    >
                      Confirmar recepción
                    </Button>
                  )}
                  {order.disputeId && (
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/cuenta/disputas/${order.disputeId}`}>
                        Ver disputa
                      </Link>
                    </Button>
                  )}
                  {canOpenDisputeUi(order) && (
                    <DisputeOpenDialog
                      order={order}
                      onOpened={(disputeId) => {
                        router.push(`/cuenta/disputas/${disputeId}`);
                      }}
                    />
                  )}
                </div>
                {canBuyerReviewOrder(order, user.id, reviewedOrderIds) && (
                  <div className="px-6 pb-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setReviewOrder(order);
                        setReviewOpen(true);
                      }}
                    >
                      Valorar vendedor
                    </Button>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>

        <SellerReviewDialog
          order={reviewOrder}
          open={reviewOpen}
          onOpenChange={setReviewOpen}
          onSubmit={handleSubmitReview}
        />
      </div>
    </PermissionGate>
  );
}
