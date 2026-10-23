import { DisputeDetailPage } from "@/features/disputes/DisputeDetailPage";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function DisputaPage({ params }: Props) {
  const { id } = await params;
  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <DisputeDetailPage disputeId={id} />
    </div>
  );
}
