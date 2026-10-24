"use client";

import { CoinsIcon } from "lucide-react";

import { useVirtualWallet } from "@/features/payments/use-virtual-wallet";
import { formatFiatPrice } from "@/lib/format-price";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const LEDGER_LABEL: Record<string, string> = {
  assigned: "Asignado",
  spent: "Gastado",
  refunded: "Devuelto",
};

export function VirtualBalanceAccountCard() {
  const { wallet, loading, error } = useVirtualWallet();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <CoinsIcon className="size-5 text-sc-yellow-text" aria-hidden />
          Dinero virtual
        </CardTitle>
        <CardDescription>
          Saldo asignado, no comprado. Cada movimiento guarda su estado y el pedido
          asociado cambia con él.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <p className="text-3xl font-bold text-sc-text">
          {loading && !wallet
            ? "…"
            : formatFiatPrice({
                amount: wallet?.balanceEur ?? 0,
                currency: "EUR",
              })}
        </p>
        <p className="text-sm text-sc-text-muted">
          Asignado al abrir la cuenta:{" "}
          {formatFiatPrice({
            amount: wallet?.assignedEur ?? 0,
            currency: "EUR",
          })}
          . No hay botón de compra de saldo.
        </p>
        {error && (
          <p role="alert" className="text-sm text-sc-negative">
            {error}
          </p>
        )}
        {wallet && wallet.ledger.length > 0 && (
          <ul className="grid gap-2 text-sm">
            {wallet.ledger.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 border-t border-sc-border pt-2"
              >
                <span className="text-sc-text">
                  {LEDGER_LABEL[entry.state] ?? entry.state}
                </span>
                <span className="text-sc-text-muted">
                  {formatFiatPrice({ amount: entry.amountEur, currency: "EUR" })} →{" "}
                  {formatFiatPrice({ amount: entry.balanceAfterEur, currency: "EUR" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
