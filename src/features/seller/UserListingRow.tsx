"use client";

import { useUserListings } from "@/contexts/listings-context";
import { PaymentMethodBadge } from "@/features/listings/components/PaymentMethodBadge";
import { ListingStatusBadge } from "@/features/listings/components/ListingStatusBadge";
import { PriceDisplay } from "@/features/listings/components/PriceDisplay";
import { formatListingStockLabel } from "@/lib/marketplace/listing-status";
import { useCanSellerPublish } from "@/hooks/use-seller-verified";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { Button } from "@/components/ui/button";
import type { Listing } from "@/types/marketplace";
import Image from "next/image";
import Link from "next/link";
import { PencilIcon } from "lucide-react";

export function UserListingRow({ listing }: { listing: Listing }) {
  const { updateListing } = useUserListings();
  const publishStatus = isFirebaseConfigured() ? "pending" : "active";
  const canPublish = useCanSellerPublish();

  return (
    <div className="flex gap-4 rounded-lg border border-sc-border bg-sc-surface p-4">
      <Link
        href={`/producto/${listing.slug}`}
        className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-sc-bg-elevated"
      >
        <Image
          src={listing.images[0] ?? "/next.svg"}
          alt={listing.title}
          fill
          sizes="80px"
          className="object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <Link
            href={`/producto/${listing.slug}`}
            className="font-semibold text-sc-text"
          >
            {listing.title}
          </Link>
          <ListingStatusBadge status={listing.status} />
        </div>
        <PriceDisplay
          priceFiat={listing.priceFiat}
          priceCrypto={listing.priceCrypto}
          compact
        />
        {formatListingStockLabel(listing.stock) && (
          <p className="text-xs text-sc-text-muted">
            {formatListingStockLabel(listing.stock)}
          </p>
        )}
        <div className="flex flex-wrap gap-1">
          {listing.paymentMethods.map((m) => (
            <PaymentMethodBadge key={m} method={m} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline" className="w-fit">
            <Link href={`/panel/publicaciones/${listing.id}/editar`}>
              <PencilIcon className="size-4" />
              Editar
            </Link>
          </Button>
          {listing.status === "active" && (
            <Button
              size="sm"
              variant="secondary"
              className="w-fit"
              onClick={() => void updateListing(listing.id, "draft")}
            >
              Marcar borrador
            </Button>
          )}
          {listing.status === "draft" && (
            <Button
              size="sm"
              className="w-fit"
              disabled={!canPublish}
              title={
                canPublish
                  ? undefined
                  : "Un administrador debe aprobar tu cuenta de vendedor para publicar"
              }
              onClick={() => void updateListing(listing.id, publishStatus)}
            >
              {isFirebaseConfigured() ? "Enviar a revisión" : "Publicar"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
