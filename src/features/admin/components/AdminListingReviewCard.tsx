"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckIcon, CopyIcon, ExternalLinkIcon } from "lucide-react";

import { CategoryLabel } from "@/features/listings/components/CategoryLabel";
import { PaymentMethodBadge } from "@/features/listings/components/PaymentMethodBadge";
import { PriceDisplay } from "@/features/listings/components/PriceDisplay";
import { formatListingStockLabel } from "@/lib/marketplace/listing-status";
import { findCategoryById } from "@/lib/marketplace/category-catalog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  ResponsiveCardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import type { Category, Listing, Seller } from "@/types/marketplace";

type AdminListingReviewCardProps = {
  listing: Listing;
  categories: Category[];
  seller?: Seller;
  onApprove: () => void;
  onReject: () => void;
};

function productPreviewUrl(slug: string): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/producto/${slug}`;
  }
  return `/producto/${slug}`;
}

export function AdminListingReviewCard({
  listing,
  categories,
  seller,
  onApprove,
  onReject,
}: AdminListingReviewCardProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [copied, setCopied] = useState(false);
  const category = findCategoryById(categories, listing.categoryId);
  const images = listing.images.length > 0 ? listing.images : ["/next.svg"];
  const activeImage = images[Math.min(selectedImage, images.length - 1)]!;
  const previewUrl = productPreviewUrl(listing.slug);

  async function copyPreviewUrl() {
    try {
      await navigator.clipboard.writeText(previewUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const stockLabel = formatListingStockLabel(listing.stock);

  return (
    <Card>
      <ResponsiveCardHeader className="sm:items-start">
        <div className="space-y-1">
          <CardTitle className="text-xl">{listing.title}</CardTitle>
          <p className="text-sm text-sc-text-muted">
            ID: {listing.id} · Vendedor: {seller?.name ?? listing.sellerId}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button size="sm" onClick={onApprove}>
            Aprobar
          </Button>
          <Button size="sm" variant="secondary" onClick={onReject}>
            Rechazar
          </Button>
        </div>
      </ResponsiveCardHeader>

      <CardContent className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
        <div className="flex flex-col gap-3">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-sc-border bg-sc-bg-elevated">
            <Image
              src={activeImage}
              alt={listing.title}
              fill
              className="object-contain"
              sizes="320px"
            />
          </div>
          {images.length > 1 && (
            <ul className="flex gap-2 overflow-x-auto pb-1">
              {images.map((src, index) => (
                <li key={`${src}-${index}`} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    className={cn(
                      "relative size-14 cursor-pointer overflow-hidden rounded-md border-2 transition-colors",
                      index === selectedImage
                        ? "border-sc-yellow"
                        : "border-transparent opacity-70 hover:opacity-100",
                    )}
                    aria-label={`Ver imagen ${index + 1}`}
                  >
                    <Image
                      src={src}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {category && (
              <span className="rounded-full border border-sc-border px-2.5 py-0.5 text-xs text-sc-text-muted">
                <CategoryLabel category={category} />
              </span>
            )}
            {listing.paymentMethods.map((method) => (
              <PaymentMethodBadge key={method} method={method} />
            ))}
          </div>

          <PriceDisplay
            priceFiat={listing.priceFiat}
            priceCrypto={listing.priceCrypto}
          />

          {stockLabel && <p className="text-sm text-sc-text-muted">{stockLabel}</p>}

          <div className="grid gap-2">
            <h3 className="text-sm font-semibold text-sc-text">Descripción</h3>
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-sc-text-muted">
              {listing.description}
            </p>
          </div>

          <div className="grid gap-2 rounded-lg border border-sc-border bg-sc-bg-elevated p-4">
            <h3 className="text-sm font-semibold text-sc-text">
              Enlace de vista previa
            </h3>
            <p className="text-xs text-sc-text-muted">
              Borradores y publicaciones en revisión solo son accesibles con este enlace
              directo.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input readOnly value={previewUrl} aria-label="Enlace de vista previa" />
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => void copyPreviewUrl()}
                >
                  {copied ? (
                    <CheckIcon className="size-4" />
                  ) : (
                    <CopyIcon className="size-4" />
                  )}
                  {copied ? "Copiado" : "Copiar"}
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link
                    href={`/producto/${listing.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLinkIcon className="size-4" />
                    Abrir
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {seller && (
            <p className="text-sm text-sc-text-muted">
              Perfil del vendedor:{" "}
              <Link
                href={`/vendedor/${seller.slug}`}
                className="text-sc-yellow-text hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                {seller.name}
              </Link>
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
