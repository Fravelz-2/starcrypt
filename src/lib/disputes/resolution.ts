import { getAdminDb } from "@/lib/firebase/admin";
import { incrementSellerSalesCount } from "@/lib/marketplace/seller-sales";
import type { Dispute, DisputeProposalKind, DisputeResolution } from "@/types/dispute";
import type { Order } from "@/types/order";

export function proposalKindToResolution(
  kind: DisputeProposalKind,
  _amount?: number,
): DisputeResolution {
  if (kind === "release_to_seller") return "release_seller";
  if (kind === "partial_refund") return "partial_refund";
  return "refund_buyer";
}

export async function executeDisputeResolution(
  dispute: Dispute,
  order: Order,
  resolution: DisputeResolution,
  resolutionAmount?: number,
): Promise<void> {
  const db = getAdminDb();
  const now = new Date().toISOString();

  if (dispute.escrowId) {
    const escrowRef = db.collection("escrows").doc(dispute.escrowId);
    if (resolution === "release_seller") {
      await Promise.all([
        escrowRef.update({ status: "released", updatedAt: now }),
        db.collection("orders").doc(order.id).update({
          status: "delivered",
          updatedAt: now,
        }),
        incrementSellerSalesCount(order.sellerId),
      ]);
    } else {
      await escrowRef.update({ status: "refunded", updatedAt: now });
    }
  } else if (resolution === "release_seller") {
    await Promise.all([
      db.collection("orders").doc(order.id).update({
        status: "delivered",
        updatedAt: now,
      }),
      incrementSellerSalesCount(order.sellerId),
    ]);
  }

  await db
    .collection("disputes")
    .doc(dispute.id)
    .update({
      status: "resolved",
      resolution,
      ...(resolutionAmount !== undefined ? { resolutionAmount } : {}),
      resolvedAt: now,
      updatedAt: now,
      activeProposalId: null,
    });
}

export async function getEscrowIdForOrder(orderId: string): Promise<string | null> {
  const snap = await getAdminDb()
    .collection("escrows")
    .where("orderId", "==", orderId)
    .limit(1)
    .get();
  if (snap.empty) return null;
  return snap.docs[0]!.id;
}
