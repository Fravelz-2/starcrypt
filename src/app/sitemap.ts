import type { MetadataRoute } from "next";

import {
  safeSitemapListings,
  safeSitemapSellers,
} from "@/lib/marketplace/sitemap-catalog";
import { isListingIndexable } from "@/lib/marketplace/listing-status";
import { getSiteUrl } from "@/lib/site";

/** Keep in sync with CACHE_REVALIDATE.sitemap in cache-tags.ts */
export const revalidate = 3600;

function parseLastModified(value?: string): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [listings, sellers] = await Promise.all([
    safeSitemapListings(),
    safeSitemapSellers(),
  ]);

  const staticPaths = [
    "",
    "/explorar",
    "/vendedores",
    "/privacidad",
    "/terminos",
    "/cookies",
    "/reembolsos",
    "/prohibidos",
    "/soporte",
  ];

  const staticRoutes: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path === "/explorar" ? 0.8 : 0.4,
  }));

  const productRoutes: MetadataRoute.Sitemap = [];
  for (const listing of listings) {
    if (!isListingIndexable(listing.status)) continue;
    const lastModified = parseLastModified(listing.updatedAt);
    productRoutes.push({
      url: `${siteUrl}/producto/${listing.slug}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  const sellerRoutes: MetadataRoute.Sitemap = sellers.map((seller) => ({
    url: `${siteUrl}/vendedor/${seller.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...productRoutes, ...sellerRoutes];
}
