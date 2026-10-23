"use client";

import { useEffect, useMemo, useState } from "react";

import { FIAT_CURRENCIES } from "@/data/fiat-currencies";
import { CRYPTO_CURRENCIES } from "@/data/crypto-currencies";
import { useDisplayPreferences } from "@/contexts/preferences-context";
import { CurrencyCombobox } from "@/features/account/components/CurrencyCombobox";
import {
  cryptoOptionLabel,
  fiatOptionLabel,
} from "@/lib/marketplace/currency-defaults";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { CryptoSymbol, FiatCurrency } from "@/types/marketplace";

export function CurrencySettingsCard() {
  const { preferences, updatePreferences } = useDisplayPreferences();
  const [fiatCurrency, setFiatCurrency] = useState(preferences.fiatCurrency);
  const [cryptoSymbol, setCryptoSymbol] = useState(preferences.cryptoSymbol);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const dirty =
    fiatCurrency !== preferences.fiatCurrency ||
    cryptoSymbol !== preferences.cryptoSymbol;

  useEffect(() => {
    queueMicrotask(() => {
      setFiatCurrency(preferences.fiatCurrency);
      setCryptoSymbol(preferences.cryptoSymbol);
    });
  }, [preferences.cryptoSymbol, preferences.fiatCurrency]);

  const fiatOptions = useMemo(
    () =>
      FIAT_CURRENCIES.map((c) => ({
        value: c.code,
        label: fiatOptionLabel(c.code as FiatCurrency),
        keywords: `${c.symbol} ${c.name}`,
        group: c.region === "es" ? ("recommended" as const) : ("other" as const),
        badge: c.checkoutSupported ? "Cobro disponible" : undefined,
      })),
    [],
  );

  const cryptoOptions = useMemo(
    () =>
      CRYPTO_CURRENCIES.map((c) => ({
        value: c.symbol,
        label: cryptoOptionLabel(c.symbol as CryptoSymbol),
        keywords: c.name,
        group: "recommended" as const,
      })),
    [],
  );

  async function handleSave() {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await updatePreferences({ fiatCurrency, cryptoSymbol });
      setMessage("Preferencias de moneda guardadas.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudieron guardar las preferencias.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle className="text-lg">Moneda de visualización</CardTitle>
        <CardDescription>
          Elige cómo ver precios en el catálogo. Si la moneda admite cobro local, el
          checkout intentará cobrar en ella (convertido desde EUR del producto).
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="pref-fiat">Moneda fiat</Label>
          <CurrencyCombobox
            id="pref-fiat"
            value={fiatCurrency}
            onValueChange={(value) => setFiatCurrency(value as FiatCurrency)}
            options={fiatOptions}
            placeholder="Buscar moneda fiat..."
            searchPlaceholder="Escribe EUR, peso, dólar..."
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="pref-crypto">Criptomoneda</Label>
          <CurrencyCombobox
            id="pref-crypto"
            value={cryptoSymbol}
            onValueChange={(value) => setCryptoSymbol(value as CryptoSymbol)}
            options={cryptoOptions}
            placeholder="Buscar criptomoneda..."
            searchPlaceholder="Escribe BTC, USDT..."
            recommendedLabel="Principales"
            otherLabel="Más"
          />
        </div>
        <div className="flex flex-col gap-2 sm:col-span-2">
          <Button onClick={() => void handleSave()} disabled={saving || !dirty}>
            {saving ? "Guardando..." : "Guardar moneda"}
          </Button>
          {error && <p className="text-sm text-sc-negative">{error}</p>}
          {message && <p className="text-sm text-sc-positive">{message}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
