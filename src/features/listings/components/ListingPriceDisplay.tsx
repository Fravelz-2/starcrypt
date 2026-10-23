"use client";

import { PriceDisplay } from "@/features/listings/components/PriceDisplay";
import { useListingDisplayPrice } from "@/features/listings/hooks/use-listing-display-price";
import type { Listing } from "@/types/marketplace";

type ListingPriceDisplayProps = {
  listing: Pick<Listing, "priceFiat" | "priceCrypto" | "paymentMethods">;
  compact?: boolean;
  className?: string;
};

export function ListingPriceDisplay({
  listing,
  compact,
  className,
}: ListingPriceDisplayProps) {
  const display = useListingDisplayPrice(listing);

  return (
    <PriceDisplay
      priceFiat={display.primaryFiat}
      priceCrypto={display.secondaryCrypto}
      cryptoIsEstimate={display.cryptoIsEstimate}
      compact={compact}
      className={className}
    />
  );
}
