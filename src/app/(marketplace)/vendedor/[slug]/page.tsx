import type { Metadata } from "next";
import { UserAvatar } from "@/components/ui/user-avatar";
import { resolveSellerAvatarUrl } from "@/lib/auth/user-avatar";
import { notFound } from "next/navigation";
import { CheckCircleIcon } from "lucide-react";

import { ListingCard } from "@/features/listings/components/ListingCard";
import { SellerReviewsSection } from "@/features/listings/components/SellerReviewsSection";
import { SellerStatsLine } from "@/features/listings/components/SellerStatsLine";
import { SellerTrustBadges } from "@/features/listings/components/SellerTrustBadges";
import {
  getCategories,
  getListingsBySeller,
  getSellerBySlug,
  getSellerReviews,
} from "@/lib/marketplace/queries";
import { indexById } from "@/lib/marketplace/lookups";
import { SellerJsonLd } from "@/app/(marketplace)/vendedor/[slug]/_components/SellerJsonLd";
import { cn } from "@/lib/cn";
import { resolveOgImage } from "@/lib/seo/og-image";
import { Badge } from "@/components/ui/badge";
/** Keep in sync with CACHE_REVALIDATE.catalog in cache-tags.ts */
export const revalidate = 300;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const seller = await getSellerBySlug(slug);
  if (!seller) {
    return { title: "Vendedor no encontrado", robots: { index: false, follow: false } };
  }

  const bio = seller.bio ?? "";
  const description =
    bio.length > 160
      ? `${bio.slice(0, 157)}…`
      : bio || `Perfil de ${seller.name} en Starcrypt`;

  return {
    title: seller.name,
    description,
    openGraph: {
      title: seller.name,
      description,
      url: `/vendedor/${slug}`,
      images: [resolveOgImage(seller.avatar, seller.name)],
    },
    twitter: {
      card: "summary_large_image",
      title: seller.name,
      description,
      images: [resolveOgImage(seller.avatar, seller.name).url],
    },
    alternates: { canonical: `/vendedor/${slug}` },
  };
}

export default async function VendedorPage({ params }: Props) {
  const { slug } = await params;
  const seller = await getSellerBySlug(slug);
  if (!seller) notFound();

  const [sellerListings, categories, reviews] = await Promise.all([
    getListingsBySeller(seller.id),
    getCategories(),
    getSellerReviews(seller.id),
  ]);
  const categoriesById = indexById(categories);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <SellerJsonLd seller={seller} />
      <div
        className={cn(
          "flex flex-col gap-6 rounded-lg border border-sc-border",
          "bg-sc-surface p-6 sm:flex-row sm:items-center",
        )}
      >
        <UserAvatar name={seller.name} src={resolveSellerAvatarUrl(seller)} size="xl" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-sc-text">{seller.name}</h1>
            {seller.verified && (
              <Badge variant="fiat" className="gap-1">
                <CheckCircleIcon className="size-3" /> Verificado
              </Badge>
            )}
            <SellerTrustBadges seller={seller} />
          </div>
          <SellerStatsLine
            seller={seller}
            salesLabel="ventas completadas"
            className="mt-2"
          />
          <p className="mt-3 max-w-2xl text-sc-text-muted">{seller.bio}</p>
        </div>
      </div>

      <SellerReviewsSection reviews={reviews} />

      <section className="mt-10">
        <h2 className="text-xl font-bold text-sc-text">
          Publicaciones ({sellerListings.length})
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sellerListings.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              seller={seller}
              category={categoriesById[listing.categoryId]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
