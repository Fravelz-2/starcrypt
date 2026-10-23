import type { Metadata } from "next";

import { VenderForm } from "@/features/listings/components/VenderForm";
import { getCategories } from "@/lib/marketplace/queries";
import { privatePageMetadata } from "@/lib/seo/private";

export const metadata: Metadata = {
  ...privatePageMetadata,
  title: "Publicar listing",
};

export default async function VenderPage() {
  const categories = await getCategories();

  return <VenderForm categories={categories} />;
}
