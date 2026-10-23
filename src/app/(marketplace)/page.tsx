import type { Metadata } from "next";

import { HomePage } from "@/features/home/HomePage";

/** Keep in sync with CACHE_REVALIDATE.catalog in cache-tags.ts */
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Starcrypt — Marketplace fiat + crypto",
  description:
    "Compra y vende con dinero tradicional o criptomonedas en un marketplace C2C seguro, rápido y global.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return <HomePage />;
}
