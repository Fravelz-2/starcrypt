import { FieldValue } from "firebase-admin/firestore";

import { getAdminDb } from "@/lib/firebase/admin";

export async function incrementSellerSalesCount(sellerId: string): Promise<void> {
  await getAdminDb()
    .collection("sellers")
    .doc(sellerId)
    .set({ salesCount: FieldValue.increment(1) }, { merge: true });
}
