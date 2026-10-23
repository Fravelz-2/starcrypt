import { serializeJsonLd } from "@/lib/seo/json-ld";
import { getSiteUrl } from "@/lib/site";

export function OrganizationJsonLd() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Starcrypt",
    url: siteUrl,
    logo: `${siteUrl}/icon.png`,
    description:
      "Marketplace C2C para comprar y vender con dinero tradicional o criptomonedas.",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
    />
  );
}
