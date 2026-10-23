import "server-only";

import { getAdminDb } from "@/lib/firebase/admin";
import {
  assertUnderNewUserDailyOrderLimit,
  isNewUserAccount,
  utcDayStartIso,
} from "@/lib/orders/new-user-order-limit";

/**
 * Blocks new buyers from flooding checkout (fraud basics).
 * No-op for accounts older than the new-user window.
 */
export async function enforceNewUserDailyOrderLimit(
  buyerUid: string,
  now: Date = new Date(),
): Promise<void> {
  const userSnap = await getAdminDb().collection("users").doc(buyerUid).get();
  const createdAt = userSnap.exists
    ? String(userSnap.data()?.createdAt ?? "")
    : undefined;

  if (!isNewUserAccount(createdAt || undefined, now)) return;

  const dayStart = utcDayStartIso(now);
  const ordersSnap = await getAdminDb()
    .collection("orders")
    .where("buyerId", "==", buyerUid)
    .where("createdAt", ">=", dayStart)
    .orderBy("createdAt", "asc")
    .get();

  assertUnderNewUserDailyOrderLimit(ordersSnap.size);
}
