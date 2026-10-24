"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CoinsIcon, LoaderIcon } from "lucide-react";

import { useDisplayPreferences } from "@/contexts/preferences-context";
import { buildOrderInput } from "@/features/checkout/lib/fiat-checkout-state";
import { useVirtualWallet } from "@/features/payments/use-virtual-wallet";
import { getIdToken } from "@/lib/firebase/auth";
import { formatFiatPrice } from "@/lib/format-price";
import { roundEur } from "@/lib/payments/virtual-balance";
import { trackEvent } from "@/lib/analytics/events";
import { Button } from "@/components/ui/button";
import type { Listing } from "@/types/marketplace";

type VirtualBalancePayCardProps = {
  items: { listing: Listing; quantity: number }[];
  totalEur: number;
};

const LEDGER_LABEL: Record<string, string> = {
  assigned: "Asignado",
  added: "Agregado",
  spent: "Gastado",
  refunded: "Devuelto",
};

export function VirtualBalancePayCard({ items, totalEur }: VirtualBalancePayCardProps) {
  const router = useRouter();
  const { preferences, rates } = useDisplayPreferences();
  const {
    wallet,
    loading: walletLoading,
    error: walletError,
    reload,
    signedIn,
    authLoading,
  } = useVirtualWallet();
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);
  const chargeEur = roundEur(totalEur);
  const balanceEur = wallet?.balanceEur ?? 0;
  const canPay =
    signedIn && wallet !== null && balanceEur >= chargeEur && chargeEur > 0;

  async function handlePay() {
    if (!canPay || items.length === 0 || pending.current) return;
    pending.current = true;
    setPaying(true);
    setError(null);
    trackEvent("checkout_started", { paymentType: "fiat", provider: "virtual" });

    const token = await getIdToken();
    const res = await fetch("/api/checkout/virtual", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        order: buildOrderInput(items[0]!, preferences, rates),
      }),
    });

    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error ?? "No se pudo pagar con el saldo virtual.");
      setPaying(false);
      pending.current = false;
      await reload();
      return;
    }

    const data = (await res.json()) as { orderId?: string };
    if (data.orderId) {
      window.dispatchEvent(new Event("starcrypt:orders-refresh"));
      router.push(`/cuenta/comprador?paid=${data.orderId}`);
      return;
    }
    setPaying(false);
    pending.current = false;
  }

  return (
    <div className="grid gap-3 rounded-lg border border-sc-border bg-sc-bg-elevated p-4">
      <div className="flex items-start gap-3">
        <CoinsIcon className="mt-0.5 size-5 text-sc-yellow-text" aria-hidden />
        <div>
          <p className="font-medium text-sc-text">Dinero virtual</p>
          <p className="mt-1 text-sm text-sc-text-muted">
            Se asigna al abrir la cuenta, como el balance de un exchange. No hay compra
            de este saldo. Al pagar, el pedido pasa a pagado y el stock del producto
            baja.
          </p>
        </div>
      </div>

      {authLoading ? (
        <p className="text-sm text-sc-text-muted">Comprobando sesión…</p>
      ) : signedIn ? (
        <p className="text-sm text-sc-text">
          Saldo asignado:{" "}
          <strong>
            {walletLoading && !wallet
              ? "…"
              : formatFiatPrice({ amount: balanceEur, currency: "EUR" })}
          </strong>
          {wallet ? (
            <span className="text-sc-text-muted">
              {" "}
              de {formatFiatPrice({ amount: wallet.assignedEur, currency: "EUR" })}{" "}
              iniciales
            </span>
          ) : null}
        </p>
      ) : (
        <p className="text-sm text-sc-text-muted">
          Inicia sesión para usar el saldo asignado.
        </p>
      )}

      <p className="text-sm text-sc-text-muted">
        Este pedido descuenta {formatFiatPrice({ amount: chargeEur, currency: "EUR" })}{" "}
        del saldo en EUR del catálogo. Mercado Pago, si está configurado, sigue cobrando
        el monto LATAM por separado.
      </p>

      {wallet && wallet.ledger.length > 0 && (
        <ul className="grid gap-1 text-xs text-sc-text-muted">
          {wallet.ledger.slice(0, 3).map((entry) => (
            <li key={entry.id}>
              {LEDGER_LABEL[entry.state] ?? entry.state}:{" "}
              {formatFiatPrice({ amount: entry.amountEur, currency: "EUR" })} →{" "}
              {formatFiatPrice({ amount: entry.balanceAfterEur, currency: "EUR" })}
            </li>
          ))}
        </ul>
      )}

      <Button
        type="button"
        variant="secondary"
        className="w-full"
        onClick={() => void handlePay()}
        disabled={!canPay || paying}
        aria-busy={paying}
        aria-describedby="marketplace-scope-note"
      >
        {paying ? (
          <>
            <LoaderIcon className="size-4 animate-spin" aria-hidden />
            Asignando el pago…
          </>
        ) : (
          `Pagar con dinero virtual — ${formatFiatPrice({ amount: chargeEur, currency: "EUR" })}`
        )}
      </Button>

      {walletError && (
        <p role="alert" className="text-sm text-sc-negative">
          {walletError}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-sc-negative">
          {error}
        </p>
      )}
      {signedIn && wallet && !canPay && chargeEur > 0 && (
        <p className="text-sm text-sc-yellow-text">
          Saldo insuficiente. Este dinero no se recarga con una compra.
        </p>
      )}
    </div>
  );
}
