"use client";

import { WagmiProvider } from "wagmi";

import { wagmiConfig } from "@/lib/wagmi/config";

/** Loaded only when NEXT_PUBLIC_CRYPTO_ENABLED=true. */
export function WagmiShell({ children }: { children: React.ReactNode }) {
  return <WagmiProvider config={wagmiConfig}>{children}</WagmiProvider>;
}
