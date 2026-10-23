export const CACHE_REVALIDATE = {
  catalog: 300,
  adminMetrics: 60,
  sitemap: 3600,
  fx: 600,
} as const;

export const CACHE_TAGS = {
  catalogListings: "catalog:listings",
  catalogSellers: "catalog:sellers",
  catalogCategories: "catalog:categories",
  adminMetrics: "admin:metrics",
  fxRates: "fx:rates",
} as const;

export function listingSlugTag(slug: string): string {
  return `listing:slug:${slug}`;
}

export function listingIdTag(id: string): string {
  return `listing:id:${id}`;
}

export function sellerIdTag(id: string): string {
  return `seller:id:${id}`;
}

export function sellerSlugTag(slug: string): string {
  return `seller:slug:${slug}`;
}

export function sellerListingsTag(sellerId: string): string {
  return `seller:listings:${sellerId}`;
}
