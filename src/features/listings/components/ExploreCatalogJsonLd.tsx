import { serializeJsonLd } from "@/lib/seo/json-ld";
import { isListingIndexable } from "@/lib/marketplace/listing-status";
import { getSiteUrl } from "@/lib/site";
import type { Listing } from "@/types/marketplace";

const MAX_ITEMS = 20;

type ExploreCatalogJsonLdProps = {
  listings: Listing[];
};

export function ExploreCatalogJsonLd({ listings }: ExploreCatalogJsonLdProps) {
  const siteUrl = getSiteUrl();
  const indexable = listings.filter((listing) => isListingIndexable(listing.status));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Catálogo Starcrypt",
    url: `${siteUrl}/explorar`,
    numberOfItems: indexable.length,
    itemListElement: indexable.slice(0, MAX_ITEMS).map((listing, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/producto/${listing.slug}`,
      name: listing.title,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
    />
  );
}
