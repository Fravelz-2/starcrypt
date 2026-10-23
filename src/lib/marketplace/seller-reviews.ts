import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin-db";

export type SellerReviewPublic = {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
};

export async function getSellerReviews(
  sellerId: string,
  limit = 10,
): Promise<SellerReviewPublic[]> {
  if (!isAdminConfigured()) return [];

  const snap = await getAdminDb()
    .collection("seller_reviews")
    .where("sellerId", "==", sellerId)
    .limit(limit)
    .get();

  const reviews = snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      rating: Number(data.rating ?? 0),
      comment: data.comment as string | undefined,
      createdAt: String(data.createdAt ?? ""),
    } satisfies SellerReviewPublic;
  });

  return reviews.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}
