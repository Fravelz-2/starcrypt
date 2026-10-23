import "server-only";

import { getAdminDb } from "@/lib/firebase/admin";

export async function loadSellerVerified(sellerId: string): Promise<boolean> {
  const snap = await getAdminDb().collection("sellers").doc(sellerId).get();
  return Boolean(snap.data()?.verified);
}
