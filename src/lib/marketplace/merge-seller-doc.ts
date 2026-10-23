import type { Firestore } from "firebase-admin/firestore";

type SellerMergePayload = Record<string, unknown> & { verified?: boolean };

export async function mergeSellerDocPreservingVerification(
  db: Firestore,
  sellerId: string,
  payload: SellerMergePayload,
): Promise<void> {
  const ref = db.collection("sellers").doc(sellerId);
  const existing = await ref.get();
  const data = { ...payload };

  if (existing.exists && existing.data()?.verified === true) {
    delete data.verified;
  }

  await ref.set(data, { merge: true });
}
