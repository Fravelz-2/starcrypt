import "server-only";

import { revalidateTag, unstable_cache } from "next/cache";

import {
  computeCheckoutToPaidMetrics,
  type CheckoutConversionMetrics,
} from "@/lib/admin/checkout-conversion";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { CACHE_REVALIDATE, CACHE_TAGS } from "@/lib/marketplace/cache-tags";

export type AdminMetrics = {
  gmv: number;
  activeListings: number;
  pendingPayouts: number;
  disputedEscrows: number;
  pendingSellers: number;
  totalOrders: number;
  ordersByStatus: Record<string, number>;
  /** % checkouts → paid (see docs/metrics-checkout-to-paid.md). */
  checkoutConversion: CheckoutConversionMetrics;
};

async function fetchAdminMetricsRaw(): Promise<AdminMetrics | null> {
  if (!isAdminConfigured()) return null;

  const [ordersSnap, listingsSnap, payoutsSnap, disputesSnap, sellersSnap] =
    await Promise.all([
      getAdminDb().collection("orders").get(),
      getAdminDb().collection("listings").where("status", "==", "active").get(),
      getAdminDb().collection("payouts").where("status", "==", "pending").get(),
      getAdminDb()
        .collection("disputes")
        .where("status", "in", ["opened", "negotiating", "agreed", "escalated"])
        .get(),
      getAdminDb().collection("sellers").where("verified", "==", false).get(),
    ]);

  const orders = ordersSnap.docs.map((d) => d.data());
  const gmv = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.amountFiat * o.quantity, 0);

  const ordersByStatus = orders.reduce<Record<string, number>>((acc, order) => {
    const status = String(order.status);
    acc[status] = (acc[status] ?? 0) + 1;
    return acc;
  }, {});

  const checkoutConversion = computeCheckoutToPaidMetrics(
    orders.map((o) => ({ status: String(o.status ?? "") })),
  );

  return {
    gmv,
    activeListings: listingsSnap.size,
    pendingPayouts: payoutsSnap.size,
    disputedEscrows: disputesSnap.size,
    pendingSellers: sellersSnap.size,
    totalOrders: orders.length,
    ordersByStatus,
    checkoutConversion,
  };
}

const getCachedAdminMetrics = unstable_cache(fetchAdminMetricsRaw, ["admin-metrics"], {
  tags: [CACHE_TAGS.adminMetrics],
  revalidate: CACHE_REVALIDATE.adminMetrics,
});

export async function fetchAdminMetrics(): Promise<AdminMetrics | null> {
  if (!isAdminConfigured()) return null;
  return getCachedAdminMetrics();
}

export function revalidateAdminMetrics(): void {
  revalidateTag(CACHE_TAGS.adminMetrics, { expire: 0 });
}
