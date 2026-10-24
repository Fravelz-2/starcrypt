"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

import { useAuth } from "@/contexts/auth-context";
import { useEscrow } from "@/contexts/escrow-context";
import { isCryptoEnabled } from "@/lib/crypto/enabled";
import { cn } from "@/lib/cn";
import { EscrowStatusBadge } from "@/features/escrow/EscrowStatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  ResponsiveCardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const WalletConnectButton = dynamic(
  () =>
    import("@/features/wallet/WalletConnectButton").then((m) => m.WalletConnectButton),
  { ssr: false },
);

function CryptoPostponedBanner() {
  return (
    <output
      className={cn(
        "block rounded-lg border border-sc-yellow/40 bg-sc-bg-elevated p-4",
        "text-sm text-sc-text",
      )}
    >
      <p className="font-medium text-sc-yellow-text">Crypto / wallet aplazado (2026)</p>
      <p className="mt-1 text-sc-text-muted">
        Mercado Pago está armado y espera sus llaves. El dinero virtual asignado vive en
        el resumen de la cuenta: no se compra y los pedidos cambian de estado. Wallet
        connect, escrow y balances crypto siguen aplazados.
      </p>
    </output>
  );
}

export function WalletAccountPage() {
  const cryptoOn = isCryptoEnabled();
  const { user } = useAuth();
  const { getSellerEscrows } = useEscrow();
  const [withdrawAddress, setWithdrawAddress] = useState("");
  const [withdrawSymbol, setWithdrawSymbol] = useState("USDT");
  const [message, setMessage] = useState<string | null>(null);

  const releasedEscrows =
    cryptoOn && user
      ? getSellerEscrows(user.sellerId ?? user.id).filter(
          (e) => e.status === "released",
        )
      : [];

  const cryptoBalance = releasedEscrows.reduce((sum, e) => sum + e.amount, 0);

  function handleWithdraw() {
    if (!withdrawAddress.trim()) {
      setMessage("Ingresa una dirección de wallet válida.");
      return;
    }
    setMessage(
      `Retiro demo: ${cryptoBalance || 0} ${withdrawSymbol} → ${withdrawAddress.slice(0, 10)}...`,
    );
  }

  if (!cryptoOn) {
    return (
      <div>
        <h2 className="text-xl font-semibold text-sc-text">Wallet</h2>
        <p className="mt-2 text-sm text-sc-text-muted">
          Sección crypto desactivada en runtime.
        </p>
        <div className="mt-8">
          <CryptoPostponedBanner />
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-sc-text">Wallet</h2>
      <p className="mt-2 text-sm text-sc-text-muted">
        Conecta tu wallet, revisa escrow y retira stablecoins.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Wallet conectada</CardTitle>
            <CardDescription>Estado local — wagmi/viem en producción.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <WalletConnectButton />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Retirar stablecoins</CardTitle>
            <CardDescription>
              Disponible tras escrow liberado: {cryptoBalance.toFixed(2)} USDT/USDC
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label>Token</Label>
              <Select value={withdrawSymbol} onValueChange={setWithdrawSymbol}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USDT">USDT</SelectItem>
                  <SelectItem value="USDC">USDC</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="withdraw-addr">Dirección externa</Label>
              <Input
                id="withdraw-addr"
                placeholder="0x..."
                value={withdrawAddress}
                onChange={(e) => setWithdrawAddress(e.target.value)}
              />
            </div>
            {message && <p className="text-sm text-sc-yellow-text">{message}</p>}
            <Button onClick={handleWithdraw}>Retirar a wallet externa</Button>
          </CardContent>
        </Card>
      </div>

      {releasedEscrows.length > 0 && (
        <div className="mt-10 space-y-3">
          <h2 className="text-lg font-semibold text-sc-text">Escrows liberados</h2>
          {releasedEscrows.map((escrow) => (
            <Card key={escrow.id}>
              <ResponsiveCardHeader>
                <CardTitle className="text-base">
                  {escrow.amount} {escrow.symbol}
                </CardTitle>
                <EscrowStatusBadge status={escrow.status} />
              </ResponsiveCardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
