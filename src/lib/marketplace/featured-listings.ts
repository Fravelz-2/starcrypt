import { isListingPurchasable } from "@/lib/marketplace/listing-status";
import type { Listing } from "@/types/marketplace";

const HOME_FEATURED_LIMIT = 4;

export function getHomeFeaturedListings(listings: Listing[]): {
  listings: Listing[];
  usingFallback: boolean;
} {
  const flagged = listings.filter((listing) => listing.featured);
  if (flagged.length > 0) {
    return { listings: flagged, usingFallback: false };
  }

  const fallback = listings
    .filter((listing) => isListingPurchasable(listing))
    .toSorted((a, b) => {
      const aTime = a.updatedAt ?? "";
      const bTime = b.updatedAt ?? "";
      return bTime.localeCompare(aTime);
    })
    .slice(0, HOME_FEATURED_LIMIT);

  return { listings: fallback, usingFallback: fallback.length > 0 };
}
