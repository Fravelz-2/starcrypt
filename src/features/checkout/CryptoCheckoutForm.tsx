"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheckIcon } from "lucide-react";

import { useAuth } from "@/contexts/auth-context";
import { useCart } from "@/contexts/cart-context";
import { useDisplayPreferences } from "@/contexts/preferences-context";
import { useEscrow } from "@/contexts/escrow-context";
import { useOrders } from "@/contexts/orders-context";
import { CryptoEscrowAlerts } from "@/features/checkout/components/CryptoEscrowAlerts";
import { CheckoutProtectionNotice } from "@/features/checkout/components/CheckoutProtectionNotice";
import {
  CryptoEscrowDepositStep,
  CryptoEscrowLockedStep,
  CryptoEscrowSelectStep,
} from "@/features/checkout/components/CryptoEscrowSteps";
import { buildCryptoOrderInput } from "@/features/checkout/lib/fiat-checkout-state";
import {
  computeCryptoAmountFromListing,
  createEscrowDeposit,
} from "@/lib/payments/crypto";
import { getIdToken } from "@/lib/firebase/auth";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import {
  getDefaultEscrowSymbol,
  getEscrowNetwork,
  isEscrowDepositSymbol,
} from "@/lib/escrow/deposit-addresses";
import {
  getEscrowDepositAddress,
  hasEscrowDepositAddress,
} from "@/lib/firestore/utils";
import { trackEvent } from "@/lib/analytics/events";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { calculatePlatformFee, calculateSellerAmount } from "@/types/payment";
import type { CryptoSymbol, Listing } from "@/types/marketplace";

type CryptoCheckoutFormProps = {
  items: { listing: Listing; quantity: number }[];
};

export function CryptoCheckoutForm({ items }: CryptoCheckoutFormProps) {
  const { user } = useAuth();
  const { preferences, rates } = useDisplayPreferences();
  const { createOrder } = useOrders();
  const { addEscrow, escrows } = useEscrow();
  const { clearCart } = useCart();
  const router = useRouter();

  const [symbol, setSymbol] = useState<CryptoSymbol>(() =>
    isEscrowDepositSymbol(preferences.cryptoSymbol)
      ? preferences.cryptoSymbol
      : getDefaultEscrowSymbol(),
  );
  const activeOrderIdRef = useRef<string | null>(null);
  const [activeEscrowId, setActiveEscrowId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [txHash, setTxHash] = useState("");

  const buyerId = user?.firebaseUid ?? user?.id ?? "";
  const depositAddress = getEscrowDepositAddress(symbol);
  const hasDepositAddress = hasEscrowDepositAddress(symbol);

  const totalEur = items.reduce(
    (sum, { listing, quantity }) => sum + listing.priceFiat.amount * quantity,
    0,
  );

  const cryptoAmount = useMemo(() => {
    if (items.length === 0) return 0;
    const primary = items[0]!;
    return computeCryptoAmountFromListing(
      primary.listing,
      primary.quantity,
      symbol,
      rates,
    );
  }, [items, symbol, rates]);

  const platformFee = calculatePlatformFee(totalEur);
  const sellerAmount = calculateSellerAmount(totalEur);

  const activeEscrow = activeEscrowId
    ? escrows.find((e) => e.id === activeEscrowId)
    : undefined;
  const step =
    activeEscrow?.status === "funds_locked"
      ? "locked"
      : activeEscrow
        ? "deposit"
        : "select";

  async function handleStartEscrow() {
    if (!user) {
      setError("Inicia sesión y conecta tu wallet.");
      return;
    }
    if (items.length === 0) return;

    setLoading(true);
    setError(null);
    trackEvent("checkout_started", { paymentType: "crypto" });

    const primary = items[0]!;
    const order = await createOrder(
      buildCryptoOrderInput(primary, preferences, rates, {
        amount: cryptoAmount,
        symbol,
      }),
      buyerId,
    );

    const escrowDraft = await createEscrowDeposit({
      orderId: order.id,
      buyerId,
      sellerId: primary.listing.sellerId,
      amount: cryptoAmount,
      symbol,
      depositAddress,
    });

    const escrow = await addEscrow(escrowDraft);
    activeOrderIdRef.current = order.id;
    setActiveEscrowId(escrow.id);
    setLoading(false);
  }

  async function handleConfirmDeposit() {
    if (!activeEscrowId || !activeOrderIdRef.current) return;
    if (!isFirebaseConfigured()) {
      setError("Firebase no está configurado.");
      return;
    }

    setLoading(true);
    setError(null);

    const token = await getIdToken();
    const res = await fetch("/api/escrow/confirm-deposit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ escrowId: activeEscrowId, txHash: txHash.trim() }),
    });
    setLoading(false);
    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      setError(payload?.error ?? "No se pudo confirmar el depósito.");
      return;
    }
    trackEvent("escrow_deposited", { escrowId: activeEscrowId });
    clearCart();
    router.push("/cuenta/comprador");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheckIcon className="size-5 text-sc-positive" />
          Pago crypto con escrow
        </CardTitle>
        <CardDescription>
          USDC en Polygon o SOL en Solana. Fondos retenidos hasta confirmar entrega.
          Tipo estimado vía CoinGecko.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <CryptoEscrowAlerts
          missingDepositAddress={!hasDepositAddress}
          symbol={symbol}
        />

        <CheckoutProtectionNotice variant="crypto" />

        {step === "select" && (
          <CryptoEscrowSelectStep
            symbol={symbol}
            stablecoinAmount={cryptoAmount}
            totalEur={totalEur}
            platformFee={platformFee}
            sellerAmount={sellerAmount}
            depositAddress={depositAddress}
            loading={loading}
            error={error}
            onSymbolChange={setSymbol}
            onStartEscrow={() => void handleStartEscrow()}
          />
        )}

        {step === "deposit" && (
          <CryptoEscrowDepositStep
            depositAddress={depositAddress}
            stablecoinAmount={cryptoAmount}
            symbol={symbol}
            network={getEscrowNetwork(symbol)}
            txHash={txHash}
            loading={loading}
            error={error}
            onTxHashChange={setTxHash}
            onConfirmDeposit={() => void handleConfirmDeposit()}
          />
        )}

        {step === "locked" && <CryptoEscrowLockedStep />}
      </CardContent>
    </Card>
  );
}
