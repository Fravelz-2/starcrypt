"use client";

import { useAuth } from "@/contexts/auth-context";
import { useEscrow } from "@/contexts/escrow-context";
import { useOrders } from "@/contexts/orders-context";
import { EscrowStatusBadge } from "@/features/escrow/EscrowStatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  ResponsiveCardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Order } from "@/types/order";

type EscrowOrderActionsProps = {
  order: Order;
  viewAs: "buyer" | "seller";
};

export function EscrowOrderActions({ order, viewAs }: EscrowOrderActionsProps) {
  const { user } = useAuth();
  const { getEscrowByOrder, updateEscrowStatus } = useEscrow();
  const { updateOrderStatus } = useOrders();

  if (order.paymentType !== "crypto") return null;

  const escrow = getEscrowByOrder(order.id);
  if (!escrow) return null;

  function handleShip() {
    void updateEscrowStatus(escrow!.id, "shipped");
  }

  function handleConfirmDelivery() {
    void updateOrderStatus(order.id, "delivered");
  }

  return (
    <Card>
      <ResponsiveCardHeader>
        <div>
          <CardTitle className="text-base">Escrow crypto</CardTitle>
          <CardDescription>
            {escrow.amount} {escrow.symbol} · {escrow.network}
          </CardDescription>
        </div>
        <EscrowStatusBadge status={escrow.status} />
      </ResponsiveCardHeader>
      <div className="px-6 pb-6">
        {viewAs === "seller" && escrow.status === "funds_locked" && user && (
          <Button size="sm" onClick={handleShip}>
            Marcar como enviado
          </Button>
        )}
        {viewAs === "buyer" && escrow.status === "shipped" && user && (
          <Button size="sm" onClick={handleConfirmDelivery}>
            Confirmar entrega — liberar fondos
          </Button>
        )}
        {escrow.txHash && (
          <p className="mt-3 truncate font-mono text-xs text-sc-text-muted">
            Tx: {escrow.txHash}
          </p>
        )}
      </div>
    </Card>
  );
}
