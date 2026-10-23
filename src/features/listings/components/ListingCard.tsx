import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";

import { PaymentMethodBadge } from "@/features/listings/components/PaymentMethodBadge";
import { CategoryLabel } from "@/features/listings/components/CategoryLabel";
import { ListingStatusBadge } from "@/features/listings/components/ListingStatusBadge";
import { ListingPriceDisplay } from "@/features/listings/components/ListingPriceDisplay";
import type { Category, Listing, Seller } from "@/types/marketplace";
import { cn } from "@/lib/cn";
import { formatPriceChange } from "@/lib/format-price";
import { listingImageTransition, NAV_FORWARD } from "@/lib/view-transitions";

type ListingCardProps = {
  listing: Listing;
  seller?: Seller;
  category?: Category;
  className?: string;
};

export function ListingCard({
  listing,
  seller,
  category,
  className,
}: ListingCardProps) {
  const change = formatPriceChange(listing.priceChange24h);

  return (
    <Link
      href={`/producto/${listing.slug}`}
      transitionTypes={[...NAV_FORWARD]}
      className={cn(
        "group flex flex-col overflow-hidden rounded-lg border border-sc-border bg-sc-surface",
        "transition-[border-color,box-shadow] duration-200 ease-out",
        "motion-safe:hover:-translate-y-0.5 motion-safe:hover:border-sc-yellow/40",
        "motion-safe:hover:shadow-md motion-safe:hover:shadow-black/10",
        "motion-safe:active:translate-y-0 motion-safe:active:scale-[0.995]",
        className,
      )}
    >
      <div className="relative">
        <ViewTransition name={listingImageTransition(listing.id)} share="morph">
          <div className="relative aspect-[4/3] overflow-hidden bg-sc-bg-elevated">
            <Image
              src={listing.images[0] ?? "/next.svg"}
              alt={listing.title}
              fill
              className="object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        </ViewTransition>
        {listing.status === "draft" && (
          <span className="pointer-events-none absolute top-2 left-2 z-10">
            <ListingStatusBadge status="draft" />
          </span>
        )}
        {change && listing.priceChange24h !== undefined && (
          <span
            className={cn(
              "pointer-events-none absolute top-2 right-2 z-10 rounded-md px-2 py-0.5 text-xs font-semibold",
              listing.priceChange24h! > 0
                ? "bg-sc-positive/20 text-sc-positive"
                : "bg-sc-negative/20 text-sc-negative",
            )}
          >
            {change}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-sc-text-muted">
              {category ? <CategoryLabel category={category} /> : null}
            </p>
            <h3
              className={cn(
                "mt-1 line-clamp-2 font-semibold text-sc-text",
                "transition-colors duration-200 group-hover:text-sc-yellow-text",
              )}
            >
              {listing.title}
            </h3>
          </div>
        </div>
        <ListingPriceDisplay listing={listing} compact />
        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {listing.paymentMethods.map((m) => (
              <PaymentMethodBadge key={m} method={m} />
            ))}
          </div>
          {seller && (
            <span className="truncate text-xs text-sc-text-muted">{seller.name}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
