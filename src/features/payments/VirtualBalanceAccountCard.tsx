"use client";

import { useState, type FormEvent } from "react";
import { CoinsIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FIAT_CURRENCIES } from "@/data/fiat-currencies";
import { useDisplayPreferences } from "@/contexts/preferences-context";
import { useVirtualWallet } from "@/features/payments/use-virtual-wallet";
import { focusInput } from "@/lib/focus-ring";
import { formatFiatPrice } from "@/lib/format-price";
import { roundFiatAmount, toEurAmount } from "@/lib/fx/rates";
import { cn } from "@/lib/cn";
import {
  roundEur,
  VIRTUAL_TOP_UP_MAX,
  type VirtualLedgerEntry,
} from "@/lib/payments/virtual-balance";

const LEDGER_LABEL: Record<string, string> = {
  assigned: "Asignado",
  added: "Agregado",
  spent: "Gastado",
  refunded: "Devuelto",
};

const TOP_UP_MAX_LABEL = VIRTUAL_TOP_UP_MAX.toLocaleString("es-ES");

function parseAmount(raw: string): number {
  const normalized = raw.trim().replace(/\s/g, "").replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(normalized)) return Number.NaN;
  return Number(normalized);
}

function movementAmount(entry: VirtualLedgerEntry): string {
  if (entry.sourceAmount != null && entry.sourceCurrency) {
    return formatFiatPrice({
      amount: entry.sourceAmount,
      currency: entry.sourceCurrency,
    });
  }
  return formatFiatPrice({ amount: entry.amountEur, currency: "EUR" });
}

export function VirtualBalanceAccountCard() {
  const { preferences, rates } = useDisplayPreferences();
  const { wallet, loading, error, addFunds } = useVirtualWallet();
  const [amountRaw, setAmountRaw] = useState("");
  const [currency, setCurrency] = useState<string>(preferences.fiatCurrency);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const parsed = parseAmount(amountRaw);
  const rounded = Number.isFinite(parsed)
    ? roundFiatAmount(parsed, currency)
    : Number.NaN;
  const eurPreview =
    Number.isFinite(rounded) && rounded > 0 && rounded <= VIRTUAL_TOP_UP_MAX
      ? roundEur(toEurAmount(rounded, currency, rates))
      : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    if (!Number.isFinite(rounded) || rounded <= 0) {
      setFormError("Indica una cantidad mayor que 0.");
      return;
    }
    if (rounded > VIRTUAL_TOP_UP_MAX) {
      setFormError(`El máximo por vez es ${TOP_UP_MAX_LABEL} en la moneda elegida.`);
      return;
    }

    setFormError(null);
    setSubmitting(true);
    const result = await addFunds(rounded, currency);
    setSubmitting(false);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setAmountRaw("");
  }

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
          . Puedes agregar más, de más de 0 hasta {TOP_UP_MAX_LABEL} en la moneda que
          elijas. El saldo de la cuenta se guarda en euros.
        </p>

        <form onSubmit={(event) => void handleSubmit(event)} className="grid gap-2">
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_9rem_auto] sm:items-end">
            <label className="grid gap-1 text-sm text-sc-text">
              Cantidad
              <Input
                inputMode="decimal"
                name="amount"
                autoComplete="off"
                placeholder="0"
                min={0}
                max={VIRTUAL_TOP_UP_MAX}
                value={amountRaw}
                onChange={(event) => {
                  setAmountRaw(event.target.value);
                  setFormError(null);
                }}
                aria-describedby="virtual-top-up-limit"
              />
            </label>
            <label className="grid gap-1 text-sm text-sc-text">
              Moneda
              <select
                name="currency"
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                className={cn(
                  "flex h-10 w-full rounded-lg border border-sc-border bg-sc-bg px-3 py-2",
                  "text-sm text-sc-text",
                  focusInput,
                )}
              >
                {FIAT_CURRENCIES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.code}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit" disabled={submitting || (loading && !wallet)}>
              {submitting ? "Agregando…" : "Agregar"}
            </Button>
          </div>
          <p id="virtual-top-up-limit" className="text-xs text-sc-text-muted">
            Límite de 0 a {TOP_UP_MAX_LABEL}, en cualquier moneda.
            {eurPreview != null && currency !== "EUR"
              ? ` Se acreditan ${formatFiatPrice({ amount: eurPreview, currency: "EUR" })}.`
              : ""}
          </p>
        </form>

        {formError && (
          <p role="alert" className="text-sm text-sc-negative">
            {formError}
          </p>
        )}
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
                  {movementAmount(entry)} →{" "}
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
