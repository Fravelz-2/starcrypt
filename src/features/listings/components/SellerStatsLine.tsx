import { StarIcon } from "lucide-react";

import { formatSellerPublicStats } from "@/lib/marketplace/seller-rating";
import { cn } from "@/lib/cn";
import type { Seller } from "@/types/marketplace";

type SellerStatsLineProps = {
  seller: Seller;
  salesLabel?: "ventas" | "ventas completadas";
  className?: string;
};

export function SellerStatsLine({
  seller,
  salesLabel = "ventas",
  className,
}: SellerStatsLineProps) {
  const stats = formatSellerPublicStats(seller, salesLabel);

  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-1 text-sm text-sc-text-muted",
        className,
      )}
    >
      {stats.showRating ? (
        <>
          <StarIcon className="size-3 shrink-0 fill-sc-yellow-text text-sc-yellow-text" />
          <span>{stats.ratingText}</span>
          <span aria-hidden>·</span>
        </>
      ) : (
        <>
          <span>{stats.ratingText}</span>
          <span aria-hidden>·</span>
        </>
      )}
      <span>{stats.salesText}</span>
    </p>
  );
}
