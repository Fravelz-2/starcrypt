"use client";

import Link from "next/link";
import { PencilIcon } from "lucide-react";

import { useAuth } from "@/contexts/auth-context";
import { useUserListings } from "@/contexts/listings-context";
import { ListingStatusBadge } from "@/features/listings/components/ListingStatusBadge";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { resolveUserSellerId } from "@/lib/marketplace/resolve-user-seller-id";
import { useCanSellerPublish } from "@/hooks/use-seller-verified";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { Listing } from "@/types/marketplace";

type ProductOwnerActionsProps = {
  listing: Listing;
};

export function ProductOwnerActions({ listing }: ProductOwnerActionsProps) {
  const { user } = useAuth();
  const { updateListing } = useUserListings();
  const canPublish = useCanSellerPublish();

  if (!user) return null;

  const isOwner = resolveUserSellerId(user) === listing.sellerId;
  if (!isOwner) return null;

  const publishStatus = isFirebaseConfigured() ? "pending" : "active";
  const isPreviewOnly = listing.status === "draft" || listing.status === "pending";

  return (
    <section
      className={cn(
        "rounded-lg border border-sc-yellow/30 bg-sc-bg-elevated p-4",
        "flex flex-col gap-3",
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-semibold text-sc-text">Opciones de vendedor</p>
        <ListingStatusBadge status={listing.status} />
      </div>

      {isPreviewOnly && (
        <p className="text-xs text-sc-text-muted">
          Esta publicación solo es accesible con su enlace directo hasta que esté activa
          en el marketplace.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant="secondary">
          <Link href={`/panel/publicaciones/${listing.id}/editar`}>
            <PencilIcon className="size-4" />
            Editar publicación
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/panel/publicaciones">Mis publicaciones</Link>
        </Button>
        {listing.status === "draft" && (
          <Button
            size="sm"
            disabled={!canPublish}
            title={
              canPublish
                ? undefined
                : "Un administrador debe aprobar tu cuenta de vendedor para publicar"
            }
            onClick={() => void updateListing(listing.id, publishStatus)}
          >
            Enviar a revisión
          </Button>
        )}
        {listing.status === "active" && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => void updateListing(listing.id, "draft")}
          >
            Marcar borrador
          </Button>
        )}
      </div>
    </section>
  );
}
