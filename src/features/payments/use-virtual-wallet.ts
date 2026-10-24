"use client";

import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/contexts/auth-context";
import { getIdToken } from "@/lib/firebase/auth";
import type { VirtualLedgerEntry } from "@/lib/payments/virtual-balance";

export type VirtualWalletView = {
  balanceEur: number;
  assignedEur: number;
  ledger: VirtualLedgerEntry[];
};

export function useVirtualWallet() {
  const { user, isLoading } = useAuth();
  const [wallet, setWallet] = useState<VirtualWalletView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    if (!user) {
      setWallet(null);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    const token = await getIdToken();
    const res = await fetch("/api/payments/virtual-balance", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    setLoading(false);

    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error ?? "No se pudo cargar el saldo virtual.");
      return;
    }

    setWallet((await res.json()) as VirtualWalletView);
  }, [user]);

  useEffect(() => {
    queueMicrotask(() => {
      void reload();
    });
  }, [reload]);

  return {
    wallet,
    loading,
    error,
    reload,
    signedIn: Boolean(user),
    authLoading: isLoading,
  };
}
