import { describe, expect, it } from "vitest";

import { getHomeFeaturedListings } from "@/lib/marketplace/featured-listings";
import type { Listing } from "@/types/marketplace";

function makeListing(overrides: Partial<Listing> = {}): Listing {
  return {
    id: "listing-1",
    slug: "producto",
    title: "Producto",
    description: "Descripción",
    images: [],
    categoryId: "cat-1",
    sellerId: "seller-1",
    priceFiat: { amount: 10, currency: "EUR" },
    paymentMethods: ["fiat"],
    stock: 5,
    status: "active",
    ...overrides,
  };
}

describe("getHomeFeaturedListings", () => {
  it("returns flagged listings when they exist", () => {
    const featured = makeListing({ id: "featured", featured: true });
    const other = makeListing({ id: "other" });

    const result = getHomeFeaturedListings([other, featured]);

    expect(result.usingFallback).toBe(false);
    expect(result.listings.map((listing) => listing.id)).toEqual(["featured"]);
  });

  it("falls back to recent active listings when none are featured", () => {
    const older = makeListing({
      id: "older",
      updatedAt: "2026-01-01T00:00:00.000Z",
    });
    const newer = makeListing({
      id: "newer",
      updatedAt: "2026-02-01T00:00:00.000Z",
    });

    const result = getHomeFeaturedListings([older, newer]);

    expect(result.usingFallback).toBe(true);
    expect(result.listings.map((listing) => listing.id)).toEqual(["newer", "older"]);
  });

  it("ignores non-purchasable listings in fallback", () => {
    const soldOut = makeListing({ id: "sold-out", stock: 0 });
    const active = makeListing({ id: "active", updatedAt: "2026-01-01T00:00:00.000Z" });

    const result = getHomeFeaturedListings([soldOut, active]);

    expect(result.usingFallback).toBe(true);
    expect(result.listings.map((listing) => listing.id)).toEqual(["active"]);
  });
});
