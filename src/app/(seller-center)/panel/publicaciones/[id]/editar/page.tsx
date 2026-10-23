import { EditListingPage } from "@/features/listings/components/EditListingPage";
import { getCategories } from "@/lib/marketplace/queries";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditarPublicacionPage({ params }: Props) {
  const [{ id }, categories] = await Promise.all([params, getCategories()]);

  return <EditListingPage listingId={id} categories={categories} />;
}
