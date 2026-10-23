import { serializeJsonLd } from "@/lib/seo/json-ld";
import { getSiteUrl } from "@/lib/site";
import type { Listing } from "@/types/marketplace";

type ProductJsonLdProps = {
  listing: Listing;
};

export function ProductJsonLd({ listing }: ProductJsonLdProps) {
  const siteUrl = getSiteUrl();
  const productUrl = `${siteUrl}/producto/${listing.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    description: listing.description,
    image: listing.images.length ? listing.images : undefined,
    url: productUrl,
    offers: {
      "@type": "Offer",
      price: listing.priceFiat.amount,
      priceCurrency: listing.priceFiat.currency,
      availability: "https://schema.org/InStock",
      url: productUrl,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
    />
  );
}
