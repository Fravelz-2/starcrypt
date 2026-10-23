"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";
import { injected } from "@wagmi/connectors";
import { WalletIcon } from "lucide-react";

import { useAuth } from "@/contexts/auth-context";
import { getIdToken } from "@/lib/firebase/auth";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export function WalletConnectButton({ className }: { className?: string }) {
  const { user } = useAuth();
  const { address, isConnected, chain } = useAccount();
  const { connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  const shortAddress = address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "";

  async function saveWalletAddress(walletAddress: string) {
    if (!isFirebaseConfigured() || !user?.firebaseUid) return;

    const token = await getIdToken();
    await fetch("/api/users/wallet", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: "include",
      body: JSON.stringify({ walletAddress }),
    });
  }

  if (isConnected && address) {
    return (
      <Button
        type="button"
        variant="secondary"
        className={cn("gap-2", className)}
        onClick={() => disconnect()}
        aria-label={`Wallet conectada ${shortAddress}${chain ? ` en ${chain.name}` : ""}. Pulsa para desconectar.`}
      >
        <WalletIcon className="size-4" />
        {shortAddress}
        {chain ? ` · ${chain.name}` : ""}
      </Button>
    );
  }

  return (
    <Button
      type="button"
      className={cn("gap-2", className)}
      disabled={isPending}
      aria-label={isPending ? "Conectando wallet" : "Conectar wallet"}
      onClick={() =>
        connect(
          { connector: injected() },
          {
            onSuccess: (data) => {
              void saveWalletAddress(data.accounts[0] ?? "");
            },
          },
        )
      }
    >
      <WalletIcon className="size-4" />
      {isPending ? "Conectando..." : "Conectar wallet"}
    </Button>
  );
}
