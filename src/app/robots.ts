import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site";

const PRIVATE_PREFIXES = [
  "/admin",
  "/panel",
  "/checkout",
  "/cuenta",
  "/carrito",
  "/vender",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_PREFIXES,
      },
    ],
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  };
}
