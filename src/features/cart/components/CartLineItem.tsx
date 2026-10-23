"use client";

import Image from "next/image";
import Link from "next/link";

import { PaymentMethodBadge } from "@/features/listings/components/PaymentMethodBadge";
import { ListingStatusBadge } from "@/features/listings/components/ListingStatusBadge";
import { PriceDisplay } from "@/features/listings/components/PriceDisplay";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getMaxOrderQuantity } from "@/lib/marketplace/listing-status";
import type { Listing } from "@/types/marketplace";

type CartLineItemProps = {
  listing: Listing;
  quantity: number;
  maxQuantity?: number;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
  unavailable?: boolean;
};

export function CartLineItem({
  listing,
  quantity,
  maxQuantity = getMaxOrderQuantity(listing),
  onDecrease,
  onIncrease,
  onRemove,
  unavailable = false,
}: CartLineItemProps) {
  return (
    <Card>
      <CardContent className="flex gap-4 p-4">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-sc-bg-elevated">
          <Image
            src={listing.images[0] ?? "/next.svg"}
            alt={listing.title}
            fill
            sizes="80px"
            className="object-cover"
          />
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <Link
              href={`/producto/${listing.slug}`}
              className="font-semibold text-sc-text hover:text-sc-yellow-text"
            >
              {listing.title}
            </Link>
            <ListingStatusBadge status={listing.status} />
          </div>
          {unavailable && (
            <p className="text-sm text-sc-text-muted">
              {listing.stock === 0 || listing.status === "sold"
                ? "Este producto está agotado."
                : "Este producto aún no está disponible para compra."}
            </p>
          )}
          <PriceDisplay
            priceFiat={listing.priceFiat}
            priceCrypto={listing.priceCrypto}
            compact
          />
          <div className="flex flex-wrap gap-1">
            {listing.paymentMethods.map((method) => (
              <PaymentMethodBadge key={method} method={method} />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onDecrease}
              aria-label="Reducir cantidad"
            >
              −
            </Button>
            <span className="w-8 text-center text-sm" aria-live="polite">
              {quantity}
            </span>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onIncrease}
              disabled={quantity >= maxQuantity}
              aria-label="Aumentar cantidad"
            >
              +
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="ml-auto text-sc-negative"
              onClick={onRemove}
            >
              Quitar
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
