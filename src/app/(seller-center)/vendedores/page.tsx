import type { Metadata } from "next";

import { SellerLandingPage } from "@/features/seller/SellerLandingPage";
import { SITE_OG_IMAGE } from "@/lib/seo/og-image";

const title = "Centro de vendedores";
const description =
  "Vende en Starcrypt con pagos fiat y crypto, panel de ventas y retiros seguros.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/vendedores" },
  openGraph: {
    title,
    description,
    url: "/vendedores",
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/twitter-image.png"],
  },
};

export default function VendedoresPage() {
  return <SellerLandingPage />;
}
