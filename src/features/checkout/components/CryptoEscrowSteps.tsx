"use client";

import { LoaderIcon, WalletIcon } from "lucide-react";

import { ESCROW_DEPOSIT_SYMBOLS } from "@/lib/escrow/deposit-addresses";
import { CRYPTO_CURRENCIES } from "@/data/crypto-currencies";
import { EscrowStatusBadge } from "@/features/escrow/EscrowStatusBadge";
import { CheckoutFeeSummary } from "@/features/checkout/components/CheckoutFeeSummary";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ESCROW_TIMEOUT_MINUTES } from "@/types/escrow";
import type { CryptoSymbol } from "@/types/marketplace";

const ESCROW_DEPOSIT_SYMBOL_SET = new Set<string>(ESCROW_DEPOSIT_SYMBOLS);

const ESCROW_CRYPTO_OPTIONS = (() => {
  const options: (typeof CRYPTO_CURRENCIES)[number][] = [];
  for (const coin of CRYPTO_CURRENCIES) {
    if (ESCROW_DEPOSIT_SYMBOL_SET.has(coin.symbol)) {
      options.push(coin);
    }
  }
  return options;
})();

type CryptoEscrowSelectStepProps = {
  symbol: CryptoSymbol;
  stablecoinAmount: number;
  totalEur: number;
  platformFee: number;
  sellerAmount: number;
  depositAddress: string;
  loading: boolean;
  error: string | null;
  onSymbolChange: (symbol: CryptoSymbol) => void;
  onStartEscrow: () => void;
};

export function CryptoEscrowSelectStep({
  symbol,
  stablecoinAmount,
  totalEur,
  platformFee,
  sellerAmount,
  depositAddress,
  loading,
  error,
  onSymbolChange,
  onStartEscrow,
}: CryptoEscrowSelectStepProps) {
  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor="crypto-stablecoin">Criptomoneda</Label>
        <Select value={symbol} onValueChange={(v) => onSymbolChange(v as CryptoSymbol)}>
          <SelectTrigger id="crypto-stablecoin">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ESCROW_CRYPTO_OPTIONS.map((coin) => (
              <SelectItem key={coin.symbol} value={coin.symbol}>
                {coin.name} ({coin.symbol})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-lg border border-sc-border bg-sc-bg-elevated p-4 text-sm">
        <p className="text-sc-text-muted">Monto a depositar en escrow</p>
        <p className="mt-1 text-2xl font-bold text-sc-yellow-text">
          {stablecoinAmount} {symbol}
        </p>
        <p className="mt-1 text-sc-text-muted">
          ≈ €{totalEur.toFixed(2)} · Expira en {ESCROW_TIMEOUT_MINUTES} min
        </p>
      </div>

      {error && (
        <p
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
          className="text-sm text-sc-negative"
        >
          {error}
        </p>
      )}

      <Button
        className="w-full gap-2"
        onClick={onStartEscrow}
        disabled={loading || !depositAddress}
      >
        {loading ? (
          <LoaderIcon className="size-4 animate-spin" />
        ) : (
          <WalletIcon className="size-4" />
        )}
        Iniciar pago con escrow
      </Button>

      <CheckoutFeeSummary
        total={totalEur}
        platformFee={platformFee}
        sellerAmount={sellerAmount}
        currency="EUR"
        approximateEur
      />
    </>
  );
}

type CryptoEscrowDepositStepProps = {
  depositAddress: string;
  stablecoinAmount: number;
  symbol: CryptoSymbol;
  network: string;
  txHash: string;
  loading: boolean;
  error: string | null;
  onTxHashChange: (value: string) => void;
  onConfirmDeposit: () => void;
};

export function CryptoEscrowDepositStep({
  depositAddress,
  stablecoinAmount,
  symbol,
  network,
  txHash,
  loading,
  error,
  onTxHashChange,
  onConfirmDeposit,
}: CryptoEscrowDepositStepProps) {
  return (
    <>
      <div className="rounded-lg border border-sc-yellow/40 bg-sc-bg-elevated p-4 text-sm">
        <EscrowStatusBadge status="awaiting_deposit" />
        <p className="mt-3 text-sc-text-muted">
          Envía exactamente a esta dirección custodial:
        </p>
        <p className="mt-2 font-mono break-all text-sc-text">{depositAddress}</p>
        <p className="mt-2 font-semibold text-sc-yellow-text">
          {stablecoinAmount} {symbol} · {network}
        </p>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="escrow-tx-hash">Hash de la transacción</Label>
        <Input
          id="escrow-tx-hash"
          placeholder={symbol === "USDC" ? "0x..." : "Hash o ID de transacción"}
          value={txHash}
          onChange={(e) => onTxHashChange(e.target.value)}
          required
        />
      </div>
      {error && (
        <p
          role="alert"
          aria-live="assertive"
          aria-atomic="true"
          className="text-sm text-sc-negative"
        >
          {error}
        </p>
      )}
      <Button
        className="w-full"
        onClick={onConfirmDeposit}
        disabled={loading || !txHash.trim()}
      >
        {loading ? (
          <>
            <LoaderIcon className="size-4 animate-spin" />
            Verificando transacción...
          </>
        ) : (
          "Confirmé el depósito"
        )}
      </Button>
    </>
  );
}

export function CryptoEscrowLockedStep() {
  return (
    <div className="rounded-lg border border-sc-positive/40 bg-sc-bg-elevated p-4 text-center">
      <EscrowStatusBadge status="funds_locked" />
      <p className="mt-3 text-sm text-sc-text-muted">
        Fondos en escrow. El vendedor preparará el envío.
      </p>
    </div>
  );
}
