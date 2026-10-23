import type { CartItem, Listing } from "@/types/marketplace";
import { isListingPurchasable } from "@/lib/marketplace/listing-status";

export type ResolvedCartEntry = {
  listing: Listing;
  quantity: number;
};

export function resolveCartEntries(
  items: CartItem[],
  catalog: Listing[],
): {
  entries: ResolvedCartEntry[];
  orphanedIds: string[];
} {
  const byId = new Map(catalog.map((listing) => [listing.id, listing]));
  const entries: ResolvedCartEntry[] = [];
  const orphanedIds: string[] = [];

  for (const item of items) {
    const listing = byId.get(item.listingId);
    if (listing) {
      entries.push({ listing, quantity: item.quantity });
    } else {
      orphanedIds.push(item.listingId);
    }
  }

  return { entries, orphanedIds };
}

export function countCartQuantity(entries: Pick<ResolvedCartEntry, "quantity">[]) {
  return entries.reduce((sum, entry) => sum + entry.quantity, 0);
}

export function splitPurchasableEntries(entries: ResolvedCartEntry[]) {
  const purchasable = entries.filter((entry) => isListingPurchasable(entry.listing));
  const unavailable = entries.filter((entry) => !isListingPurchasable(entry.listing));
  return { purchasable, unavailable };
}
