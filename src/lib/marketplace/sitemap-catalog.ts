import { getListings } from "@/lib/marketplace/queries";
import type { Listing, Seller } from "@/types/marketplace";

export async function safeSitemapListings(): Promise<Listing[]> {
  return getListings();
}

export async function safeSitemapSellers(): Promise<Seller[]> {
  const { getSellers } = await import("@/lib/marketplace/queries");
  return getSellers();
}
