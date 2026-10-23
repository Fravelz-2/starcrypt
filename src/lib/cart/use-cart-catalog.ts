"use client";

import { useQuery } from "@tanstack/react-query";

import type { Listing } from "@/types/marketplace";

async function fetchBrowsableCatalog(purchasableOnly: boolean): Promise<Listing[]> {
  const endpoint = purchasableOnly
    ? "/api/listings/browsable?purchasable=1"
    : "/api/listings/browsable";
  const res = await fetch(endpoint);
  if (!res.ok) throw new Error("fetch failed");
  const data = (await res.json()) as { listings?: Listing[] };
  return data.listings ?? [];
}

export function useCartCatalog(purchasableOnly = false) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["cart-catalog", purchasableOnly],
    queryFn: () => fetchBrowsableCatalog(purchasableOnly),
  });

  return {
    catalog: data ?? [],
    loading: isLoading,
    error: isError,
  };
}
