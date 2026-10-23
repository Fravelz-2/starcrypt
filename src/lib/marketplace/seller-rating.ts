import type { Seller } from "@/types/marketplace";

function getSellerReviewCount(seller: Seller): number {
  return seller.reviewCount ?? 0;
}

/** Public rating is only shown when at least one buyer review exists. */
function hasPublicSellerRating(seller: Seller): boolean {
  return getSellerReviewCount(seller) > 0 && seller.rating > 0;
}

function formatSellerRatingValue(seller: Seller): string {
  return seller.rating.toFixed(1);
}

function formatReviewCountLabel(count: number): string {
  return count === 1 ? "1 valoración" : `${count} valoraciones`;
}

export type SellerPublicStats = {
  showRating: boolean;
  ratingText: string;
  salesText: string;
};

export function formatSellerPublicStats(
  seller: Seller,
  salesLabel: "ventas" | "ventas completadas" = "ventas",
): SellerPublicStats {
  const count = seller.salesCount;
  const salesWord = count === 1 ? salesLabel.replace(/s$/, "") : salesLabel;

  const showRating = hasPublicSellerRating(seller);
  const reviewCount = getSellerReviewCount(seller);

  return {
    showRating,
    ratingText: showRating
      ? `${formatSellerRatingValue(seller)} (${formatReviewCountLabel(reviewCount)})`
      : "Sin valoraciones",
    salesText: `${count} ${salesWord}`,
  };
}

export function nextSellerRatingAggregate(
  currentRating: number,
  currentReviewCount: number,
  newRating: number,
): { rating: number; reviewCount: number } {
  const reviewCount = currentReviewCount + 1;
  const rating =
    currentReviewCount === 0
      ? newRating
      : (currentRating * currentReviewCount + newRating) / reviewCount;
  return { rating, reviewCount };
}
