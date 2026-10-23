import type { Listing, ListingStatus } from "@/types/marketplace";

export const MAX_LISTING_STOCK = 999;
const MAX_ORDER_QUANTITY = 99;

export const BROWSABLE_LISTING_STATUSES: ListingStatus[] = ["active"];

export function isListingPurchasable(
  listing: Pick<Listing, "status" | "stock">,
): boolean {
  if (listing.status !== "active") return false;
  if (listing.stock === undefined) return true;
  return listing.stock > 0;
}

export function getMaxOrderQuantity(listing: Pick<Listing, "stock">): number {
  if (listing.stock === undefined) return MAX_ORDER_QUANTITY;
  return Math.min(listing.stock, MAX_ORDER_QUANTITY);
}

export function isListingPubliclyViewable(status: ListingStatus): boolean {
  return status === "active" || status === "draft" || status === "pending";
}

export function isListingIndexable(status: ListingStatus): boolean {
  return status === "active";
}

export function formatListingStockLabel(stock: number | undefined): string | null {
  if (stock === undefined) return null;
  if (stock <= 0) return "Agotado";
  if (stock <= 5) return `Solo quedan ${stock} unidades (aprox.)`;
  return `${stock} unidades disponibles (aprox.)`;
}
