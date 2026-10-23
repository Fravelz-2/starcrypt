import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircleIcon } from "lucide-react";
import { SellerStatsLine } from "@/features/listings/components/SellerStatsLine";
import { SellerTrustBadges } from "@/features/listings/components/SellerTrustBadges";

import { ProductOwnerActions } from "@/app/(marketplace)/producto/[slug]/_components/ProductOwnerActions";
import { ProductImageGallery } from "@/app/(marketplace)/producto/[slug]/_components/ProductImageGallery";
import { ProductJsonLd } from "@/app/(marketplace)/producto/[slug]/_components/ProductJsonLd";
import { PaymentMethodBadge } from "@/features/listings/components/PaymentMethodBadge";
import { CategoryLabel } from "@/features/listings/components/CategoryLabel";
import { ListingPriceDisplay } from "@/features/listings/components/ListingPriceDisplay";
import { ListingCard } from "@/features/listings/components/ListingCard";
import {
  getCategories,
  getCategoryById,
  getListingBySlug,
  getListingsBySeller,
  getSellerById,
} from "@/lib/marketplace/queries";
import { indexById } from "@/lib/marketplace/lookups";
import { AddToCartButton } from "@/features/cart/AddToCartButton";
import { ListingStatusBadge } from "@/features/listings/components/ListingStatusBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPriceChange } from "@/lib/format-price";
import {
  formatListingStockLabel,
  isListingIndexable,
  isListingPurchasable,
} from "@/lib/marketplace/listing-status";
import { NAV_BACK } from "@/lib/view-transitions";
import { cn } from "@/lib/cn";
import { UserAvatar } from "@/components/ui/user-avatar";
import { resolveSellerAvatarUrl } from "@/lib/auth/user-avatar";
import { getSessionUser } from "@/lib/firebase/server-auth";
import { resolveUserSellerId } from "@/lib/marketplace/resolve-user-seller-id";
import { ReportListingButton } from "@/features/legal/components/ReportListingButton";
import { resolveOgImage } from "@/lib/seo/og-image";
/** Keep in sync with CACHE_REVALIDATE.catalog in cache-tags.ts */
export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) {
    return { title: "Producto no encontrado", robots: { index: false, follow: false } };
  }

  const description =
    listing.description.length > 160
      ? `${listing.description.slice(0, 157)}…`
      : listing.description;

  const indexable = isListingIndexable(listing.status);
  const ogImage = resolveOgImage(listing.images[0], listing.title);

  const sharedMeta = {
    title: listing.title,
    description,
    openGraph: {
      title: listing.title,
      description,
      url: `/producto/${slug}`,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: listing.title,
      description,
      images: [ogImage.url],
    },
  };

  return {
    ...sharedMeta,
    ...(indexable
      ? { alternates: { canonical: `/producto/${slug}` } }
      : { robots: { index: false, follow: false } }),
  };
}

export default async function ProductoPage({ params }: Props) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) notFound();

  const purchasable = isListingPurchasable(listing);
  const stockLabel = formatListingStockLabel(listing.stock);
  const sessionUser = await getSessionUser();
  const isOwner =
    Boolean(sessionUser) &&
    resolveUserSellerId({
      sellerId: sessionUser!.sellerId,
      firebaseUid: sessionUser!.uid,
      id: sessionUser!.uid,
    }) === listing.sellerId;

  const [seller, category, relatedListings, categories] = await Promise.all([
    getSellerById(listing.sellerId),
    getCategoryById(listing.categoryId),
    getListingsBySeller(listing.sellerId),
    getCategories(),
  ]);
  const categoriesById = indexById(categories);
  const related = relatedListings.filter((l) => l.id !== listing.id);
  const change = formatPriceChange(listing.priceChange24h);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {purchasable && <ProductJsonLd listing={listing} />}
      <Link
        href="/explorar"
        transitionTypes={[...NAV_BACK]}
        className="mb-6 inline-flex text-sm text-sc-text-muted transition-colors hover:text-sc-yellow-text"
      >
        ← Volver a explorar
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-lg border border-sc-border">
          <ProductImageGallery
            listingId={listing.id}
            title={listing.title}
            images={listing.images}
          />
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {(listing.status === "draft" || listing.status === "pending") && (
                <ListingStatusBadge status={listing.status} />
              )}
              <Badge variant="secondary">
                {category ? <CategoryLabel category={category} /> : "Sin categoría"}
              </Badge>
              {listing.paymentMethods.map((m) => (
                <PaymentMethodBadge key={m} method={m} />
              ))}
            </div>
            <h1 className="mt-4 text-3xl font-bold text-sc-text">{listing.title}</h1>
            {change && listing.priceChange24h !== undefined && (
              <p
                className={cn(
                  "mt-2 text-sm font-semibold",
                  listing.priceChange24h! > 0 ? "text-sc-positive" : "text-sc-negative",
                )}
              >
                {change} (24h)
              </p>
            )}
          </div>

          <ListingPriceDisplay listing={listing} />

          {stockLabel && (
            <p
              className={cn(
                "text-sm font-medium",
                purchasable ? "text-sc-text-muted" : "text-sc-negative",
              )}
            >
              {stockLabel}
            </p>
          )}

          <p className="text-sc-text-muted">{listing.description}</p>

          {seller && (
            <Link
              href={`/vendedor/${seller.slug}`}
              className={cn(
                "flex items-center gap-3 rounded-lg border border-sc-border",
                "bg-sc-surface p-4 transition-colors hover:border-sc-yellow/40",
              )}
            >
              <UserAvatar
                name={seller.name}
                src={resolveSellerAvatarUrl(seller)}
                size="md"
              />
              <div>
                <p className="flex flex-wrap items-center gap-2 font-semibold text-sc-text">
                  {seller.name}
                  {seller.verified && (
                    <CheckCircleIcon className="size-4 text-sc-positive" />
                  )}
                  <SellerTrustBadges seller={seller} />
                </p>
                <SellerStatsLine seller={seller} />
              </div>
            </Link>
          )}

          <ProductOwnerActions listing={listing} />

          {purchasable ? (
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="flex-1 sm:flex-none">
                <Link href={`/checkout?listing=${listing.slug}`}>Comprar ahora</Link>
              </Button>
              <AddToCartButton listingId={listing.id} className="flex-1 sm:flex-none" />
            </div>
          ) : !isOwner ? (
            <p className="rounded-lg border border-sc-border bg-sc-bg-elevated p-4 text-sm text-sc-text-muted">
              {listing.status === "sold" || listing.stock === 0
                ? "Este producto está agotado."
                : listing.status === "pending"
                  ? "Este producto está en revisión y aún no está disponible para compra."
                  : "Este producto es un borrador y aún no está disponible para compra."}
            </p>
          ) : null}
          {!isOwner && (
            <ReportListingButton
              listingId={listing.id}
              listingSlug={listing.slug}
              listingTitle={listing.title}
            />
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold text-sc-text">Más de este vendedor</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.slice(0, 4).map((item) => (
              <ListingCard
                key={item.id}
                listing={item}
                seller={seller ?? undefined}
                category={categoriesById[item.categoryId]}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
