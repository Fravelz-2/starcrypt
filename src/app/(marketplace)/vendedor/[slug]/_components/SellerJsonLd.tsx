import { serializeJsonLd } from "@/lib/seo/json-ld";
import { getSiteUrl } from "@/lib/site";
import type { Seller } from "@/types/marketplace";

type SellerJsonLdProps = {
  seller: Seller;
};

export function SellerJsonLd({ seller }: SellerJsonLdProps) {
  const siteUrl = getSiteUrl();
  const profileUrl = `${siteUrl}/vendedor/${seller.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: seller.name,
    description: seller.bio || `Vendedor en Starcrypt`,
    image: seller.avatar,
    url: profileUrl,
    worksFor: {
      "@type": "Organization",
      name: "Starcrypt",
      url: siteUrl,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
    />
  );
}
