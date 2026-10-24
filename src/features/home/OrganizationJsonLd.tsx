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
    description: "Marketplace C2C con paneles, Mercado Pago y dinero virtual asignado.",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
    />
  );
}
