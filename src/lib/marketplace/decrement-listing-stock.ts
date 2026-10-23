import "server-only";

import { getAdminDb } from "@/lib/firebase/admin";
import { revalidateListingChange } from "@/lib/marketplace/revalidate-catalog";

export class StockDepletionError extends Error {
  constructor(message = "Stock insuficiente") {
    super(message);
    this.name = "StockDepletionError";
  }
}

export async function decrementListingStock(
  listingId: string,
  quantity: number,
): Promise<void> {
  const db = getAdminDb();
  const listingRef = db.collection("listings").doc(listingId);
  let shouldRevalidate = false;
  let revalidateInput: { id: string; slug: string; sellerId: string } | null = null;

  await db.runTransaction(async (transaction) => {
    const snap = await transaction.get(listingRef);
    if (!snap.exists) return;

    const data = snap.data()!;
    const stock = data.stock as number | undefined;
    if (stock === undefined) return;

    if (stock < quantity) {
      throw new StockDepletionError(
        `Stock insuficiente para listing ${listingId}: ${stock} < ${quantity}`,
      );
    }

    const newStock = stock - quantity;
    const updates: Record<string, unknown> = {
      stock: newStock,
      updatedAt: new Date().toISOString(),
    };
    if (newStock === 0) {
      updates.status = "sold";
    }

    transaction.update(listingRef, updates);
    shouldRevalidate = true;
    revalidateInput = {
      id: listingId,
      slug: String(data.slug),
      sellerId: String(data.sellerId),
    };
  });

  if (shouldRevalidate && revalidateInput) {
    revalidateListingChange(revalidateInput);
  }
}
