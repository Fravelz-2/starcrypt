import type { Metadata } from "next";
import { Suspense } from "react";

import { ExploreGrid } from "@/features/listings/components/ExploreGrid";
import { ExploreCatalogJsonLd } from "@/features/listings/components/ExploreCatalogJsonLd";
import { ExploreGridSkeleton } from "@/features/listings/components/ExploreGridSkeleton";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { getCategories, getListings, getSellers } from "@/lib/marketplace/queries";
import { indexById } from "@/lib/marketplace/lookups";

/** Keep in sync with CACHE_REVALIDATE.catalog in cache-tags.ts */
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Explorar marketplace",
  description:
    "Explora productos de vendedores verificados. Filtra por categoría y paga con fiat o criptomonedas.",
  alternates: { canonical: "/explorar" },
  openGraph: {
    title: "Explorar marketplace",
    description:
      "Explora productos de vendedores verificados. Filtra por categoría y paga con fiat o criptomonedas.",
    url: "/explorar",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Starcrypt marketplace",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Explorar marketplace",
    description:
      "Explora productos de vendedores verificados. Filtra por categoría y paga con fiat o criptomonedas.",
    images: ["/twitter-image.png"],
  },
};

export default async function ExplorarPage() {
  const [listings, categories, sellers] = await Promise.all([
    getListings(),
    getCategories(),
    getSellers(),
  ]);

  return (
    <>
      <ExploreCatalogJsonLd listings={listings} />
      <Suspense fallback={<ExploreGridSkeleton />}>
        <ExploreGrid
          listings={listings}
          categories={categories}
          sellersById={indexById(sellers)}
          categoriesById={indexById(categories)}
          marketplaceAvailable={isFirebaseConfigured()}
        />
      </Suspense>
    </>
  );
}
