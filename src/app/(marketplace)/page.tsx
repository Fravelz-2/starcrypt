import type { Metadata } from "next";

import { HomePage } from "@/features/home/HomePage";

/** Keep in sync with CACHE_REVALIDATE.catalog in cache-tags.ts */
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Starcrypt — Marketplace con paneles y Mercado Pago",
  description:
    "Marketplace C2C con paneles de comprador, vendedor y admin, Mercado Pago y dinero virtual asignado.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return <HomePage />;
}
