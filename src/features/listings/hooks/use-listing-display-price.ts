"use client";

import { useMemo } from "react";

import { useDisplayPreferences } from "@/contexts/preferences-context";
import { convertListingPrice } from "@/lib/fx/convert-price";
import type { Listing } from "@/types/marketplace";

export function useListingDisplayPrice(
  listing: Pick<Listing, "priceFiat" | "priceCrypto" | "paymentMethods">,
) {
  const { preferences, rates } = useDisplayPreferences();

  return useMemo(
    () => convertListingPrice(listing, preferences, rates),
    [listing, preferences, rates],
  );
}
