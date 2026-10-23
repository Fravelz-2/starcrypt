import { StarIcon } from "lucide-react";

import { cn } from "@/lib/cn";
import type { SellerReviewPublic } from "@/lib/marketplace/seller-reviews";

type SellerReviewsSectionProps = {
  reviews: SellerReviewPublic[];
  className?: string;
};

export function SellerReviewsSection({
  reviews,
  className,
}: SellerReviewsSectionProps) {
  if (reviews.length === 0) return null;

  return (
    <section className={cn("mt-10", className)}>
      <h2 className="text-xl font-bold text-sc-text">
        Valoraciones recientes ({reviews.length})
      </h2>
      <div className="mt-6 space-y-4">
        {reviews.map((review) => (
          <article
            key={review.id}
            className="rounded-lg border border-sc-border bg-sc-surface p-4"
          >
            <div className="flex items-center gap-1 text-sc-yellow-text">
              {Array.from({ length: review.rating }).map((_, i) => (
                <StarIcon key={i} className="size-4 fill-current" />
              ))}
            </div>
            {review.comment && (
              <p className="mt-2 text-sm text-sc-text">{review.comment}</p>
            )}
            {review.createdAt && (
              <p className="mt-2 text-xs text-sc-text-muted">
                {new Date(review.createdAt).toLocaleDateString("es-ES")}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
