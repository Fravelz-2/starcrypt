import { describe, expect, it } from "vitest";

import {
  formatSellerPublicStats,
  nextSellerRatingAggregate,
} from "@/lib/marketplace/seller-rating";
import type { Seller } from "@/types/marketplace";

function makeSeller(overrides: Partial<Seller> = {}): Seller {
  return {
    id: "seller-1",
    slug: "vendedor",
    name: "Vendedor",
    avatar: "",
    rating: 0,
    salesCount: 0,
    verified: false,
    bio: "",
    ...overrides,
  };
}

describe("formatSellerPublicStats", () => {
  it("shows placeholder when there are no reviews", () => {
    const stats = formatSellerPublicStats(makeSeller());
    expect(stats.showRating).toBe(false);
    expect(stats.ratingText).toBe("Sin valoraciones");
  });

  it("shows average and review count when reviews exist", () => {
    const stats = formatSellerPublicStats(
      makeSeller({ rating: 4.5, reviewCount: 3, salesCount: 10 }),
    );
    expect(stats.showRating).toBe(true);
    expect(stats.ratingText).toBe("4.5 (3 valoraciones)");
    expect(stats.salesText).toBe("10 ventas");
  });

  it("uses singular label for one review", () => {
    const stats = formatSellerPublicStats(
      makeSeller({ rating: 5, reviewCount: 1, salesCount: 1 }),
    );
    expect(stats.ratingText).toBe("5.0 (1 valoración)");
    expect(stats.salesText).toBe("1 venta");
  });
});

describe("nextSellerRatingAggregate", () => {
  it("sets the first review as the public rating", () => {
    expect(nextSellerRatingAggregate(0, 0, 4)).toEqual({
      rating: 4,
      reviewCount: 1,
    });
  });

  it("recalculates the rolling average", () => {
    expect(nextSellerRatingAggregate(4, 1, 5)).toEqual({
      rating: 4.5,
      reviewCount: 2,
    });
  });
});
