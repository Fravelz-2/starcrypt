"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { useState } from "react";

import { isCryptoEnabled } from "@/lib/crypto/enabled";

const WagmiShell = dynamic(() => import("./wagmi-shell").then((m) => m.WagmiShell), {
  ssr: false,
});

/**
 * Always provides React Query (cart, seller payouts).
 * Wagmi/viem only mount when crypto is explicitly enabled.
 */
export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  const tree = isCryptoEnabled() ? <WagmiShell>{children}</WagmiShell> : children;

  return <QueryClientProvider client={queryClient}>{tree}</QueryClientProvider>;
}
