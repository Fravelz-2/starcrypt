"use client";

import Link from "next/link";
import { StarIcon } from "lucide-react";
import { useState } from "react";

import { setAdminListingFeatured, setAdminListingStatus } from "@/lib/admin/client-api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import type { Listing, Seller } from "@/types/marketplace";

type AdminActiveListingRowProps = {
  listing: Listing;
  seller?: Seller;
};

export function AdminActiveListingRow({ listing, seller }: AdminActiveListingRowProps) {
  const [featured, setFeatured] = useState(Boolean(listing.featured));
  const [hidden, setHidden] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggleFeatured() {
    const next = !featured;
    setSaving(true);
    setError(null);
    try {
      await setAdminListingFeatured(listing.id, next);
      setFeatured(next);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo actualizar el destacado.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function hideListing() {
    if (
      !window.confirm(
        "¿Ocultar esta publicación del catálogo? Pasará a borrador (moderación).",
      )
    ) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await setAdminListingStatus(listing.id, "draft");
      setHidden(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo ocultar la publicación.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (hidden) {
    return (
      <div className="rounded-lg border border-sc-border bg-sc-surface/60 p-4 text-sm text-sc-text-muted">
        Publicación oculta (borrador). Ya no aparece en el catálogo activo.
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-lg border border-sc-border bg-sc-surface p-4",
        "sm:flex-row sm:items-center sm:justify-between",
      )}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium text-sc-text">{listing.title}</p>
          {featured && (
            <Badge variant="fiat" className="gap-1">
              <StarIcon className="size-3 fill-current" />
              Destacado
            </Badge>
          )}
        </div>
        <p className="mt-1 text-sm text-sc-text-muted">
          {seller?.name ?? listing.sellerId} ·{" "}
          <Link
            href={`/producto/${listing.slug}`}
            className="hover:text-sc-yellow-text"
          >
            Ver publicación
          </Link>
        </p>
        {error && <p className="mt-2 text-sm text-sc-negative">{error}</p>}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={featured ? "secondary" : "outline"}
          disabled={saving}
          onClick={() => void toggleFeatured()}
        >
          {saving
            ? "Guardando..."
            : featured
              ? "Quitar de destacados"
              : "Marcar como destacado"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={saving}
          onClick={() => void hideListing()}
        >
          Ocultar
        </Button>
      </div>
    </div>
  );
}
