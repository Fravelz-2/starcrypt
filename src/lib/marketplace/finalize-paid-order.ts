import "server-only";

import type { Firestore } from "firebase-admin/firestore";

import { getAdminDb } from "@/lib/firebase/admin";
import {
  decrementListingStock,
  StockDepletionError,
} from "@/lib/marketplace/decrement-listing-stock";

export type FinalizePaidOrderInput = {
  orderId: string;
  listingId: string;
  quantity: number;
};

export type FinalizePaidOrderResult =
  | { ok: true; stockConflict: false }
  | { ok: true; stockConflict: true; reason: string };

/**
 * Reserves inventory before marking an order paid. On stock conflict the order
 * is still marked paid (funds already collected) with stockConflict for ops.
 */
export async function finalizePaidOrder(
  input: FinalizePaidOrderInput,
  db: Firestore = getAdminDb(),
): Promise<FinalizePaidOrderResult> {
  const { orderId, listingId, quantity } = input;
  const orderRef = db.collection("orders").doc(orderId);
  const now = new Date().toISOString();

  try {
    await decrementListingStock(listingId, quantity);
  } catch (error) {
    if (error instanceof StockDepletionError) {
      await orderRef.update({
        status: "paid",
        stockConflict: true,
        stockConflictReason: error.message,
        updatedAt: now,
      });
      console.error("[finalize-paid-order] stock conflict", orderId, error.message);
      return { ok: true, stockConflict: true, reason: error.message };
    }
    throw error;
  }

  await orderRef.update({
    status: "paid",
    stockConflict: false,
    updatedAt: now,
  });

  return { ok: true, stockConflict: false };
}
