"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/contexts/auth-context";
import { useOrders } from "@/contexts/orders-context";
import { usePayments } from "@/contexts/payments-context";
import { SellerApprovalGate } from "@/features/account/components/SellerApprovalGate";
import { fetchSellerPayoutBalance } from "@/features/seller/fetch-seller-payout-balance";
import { useCanSellerPublish } from "@/hooks/use-seller-verified";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatFiatPrice } from "@/lib/format-price";

export function SellerPayoutsPage() {
  const { user, isLoading } = useAuth();
  const { requestPayout, payouts } = usePayments();
  const { getSellerOrders } = useOrders();
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const sellerId = user?.sellerId ?? user?.id;
  const canRequestPayout = useCanSellerPublish();
  const { data: balance = { available: 0, pending: 0 } } = useQuery({
    queryKey: ["seller-payout-balance", sellerId, payouts.length],
    queryFn: fetchSellerPayoutBalance,
    enabled: Boolean(sellerId),
  });

  if (isLoading) {
    return <p className="px-4 py-16 text-center text-sc-text-muted">Cargando…</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-sc-text">Cobros</h1>
        <p className="mt-2 text-sc-text-muted">Inicia sesión para retirar ganancias.</p>
        <Button asChild className="mt-6">
          <Link href="/cuenta">Ingresar</Link>
        </Button>
      </div>
    );
  }

  const sellerPayouts = payouts.filter((p) => p.sellerId === sellerId);
  const paidOrders = getSellerOrders(sellerId!).filter(
    (o) => o.status === "paid" || o.status === "delivered" || o.status === "shipped",
  );

  async function handleWithdraw() {
    const value = parseFloat(amount);
    if (!value || value <= 0) {
      setMessage("Ingresa un monto válido.");
      return;
    }
    if (value > balance.available) {
      setMessage(
        `Saldo insuficiente. Disponible: ${formatFiatPrice({ amount: balance.available, currency: "EUR" })}`,
      );
      return;
    }
    try {
      await requestPayout(sellerId!, value, "EUR");
      setMessage(
        `Retiro solicitado: ${formatFiatPrice({ amount: value, currency: "EUR" })}`,
      );
      setAmount("");
      await queryClient.invalidateQueries({
        queryKey: ["seller-payout-balance", sellerId],
      });
    } catch {
      setMessage("No se pudo solicitar el retiro.");
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Cobros</h1>
      <p className="mt-2 text-sc-text-muted">
        Retira ganancias de ventas fiat. Los fondos se liberan tras confirmar entrega o
        vencer el plazo de disputa.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Saldo disponible</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-sc-positive">
              {formatFiatPrice({ amount: balance.available, currency: "EUR" })}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pendiente de liberación</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-sc-yellow-text">
              {formatFiatPrice({ amount: balance.pending, currency: "EUR" })}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Ventas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-sc-text">{paidOrders.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-10 max-w-lg">
        <CardHeader>
          <CardTitle>Solicitar retiro</CardTitle>
          <CardDescription>
            Transferencia bancaria. Los retiros quedan pendientes hasta aprobación
            admin.
          </CardDescription>
        </CardHeader>
        {!canRequestPayout ? (
          <CardContent>
            <SellerApprovalGate
              title="Aprobación de vendedor requerida"
              description="Un administrador debe aprobar tu cuenta de vendedor antes de solicitar retiros."
            />
          </CardContent>
        ) : (
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="withdraw-amount">Monto (EUR)</Label>
              <Input
                id="withdraw-amount"
                type="number"
                placeholder="100"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            {message && <p className="text-sm text-sc-yellow-text">{message}</p>}
            <Button onClick={handleWithdraw} disabled={balance.available <= 0}>
              Retirar fondos
            </Button>
          </CardContent>
        )}
      </Card>

      {sellerPayouts.length > 0 && (
        <div className="mt-10 space-y-3">
          <h2 className="text-lg font-semibold text-sc-text">Historial de retiros</h2>
          {sellerPayouts.map((payout) => (
            <Card key={payout.id}>
              <CardHeader>
                <CardTitle className="text-base">
                  {formatFiatPrice({
                    amount: payout.amount,
                    currency: payout.currency,
                  })}
                </CardTitle>
                <CardDescription>
                  {payout.status === "pending" ? "Pendiente" : "Completado"} ·{" "}
                  {payout.method}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}

      <Button asChild variant="secondary" className="mt-8">
        <Link href="/panel">Volver al panel</Link>
      </Button>
    </div>
  );
}
