import type { Firestore } from "firebase-admin/firestore";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { escalateDispute, getDisputeById } from "@/lib/disputes/server";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { incrementSellerSalesCount } from "@/lib/marketplace/seller-sales";
import { ORDER_AUTO_RELEASE_DAYS } from "@/lib/disputes/constants";
import type { Dispute } from "@/types/dispute";
import type { Order } from "@/types/order";

function verifyCronSecret(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  const header = request.headers.get("authorization");
  return header === `Bearer ${secret}`;
}

function isBlockingDispute(dispute: Dispute | null): boolean {
  return Boolean(
    dispute && dispute.status !== "resolved" && dispute.status !== "cancelled",
  );
}

function getOrderReleaseAfter(order: Order): Date | null {
  if (order.holdUntil) return new Date(order.holdUntil);
  if (!order.shippedAt) return null;
  return new Date(
    new Date(order.shippedAt).getTime() + ORDER_AUTO_RELEASE_DAYS * 24 * 60 * 60 * 1000,
  );
}

async function expireProposal(
  db: Firestore,
  disputeId: string,
  activeProposalId: string,
  now: Date,
) {
  const messageId = `msg-exp-${disputeId}-${now.getTime()}`;
  await Promise.all([
    db
      .collection("disputes")
      .doc(disputeId)
      .collection("messages")
      .doc(activeProposalId)
      .update({ proposalStatus: "expired" }),
    db.collection("disputes").doc(disputeId).update({
      activeProposalId: null,
      proposalRespondBy: null,
      updatedAt: now.toISOString(),
    }),
    db.collection("disputes").doc(disputeId).collection("messages").doc(messageId).set({
      id: messageId,
      senderId: "system",
      senderRole: "staff",
      type: "system",
      body: "La propuesta expiró sin respuesta.",
      createdAt: now.toISOString(),
    }),
  ]);
}

async function autoReleaseOrder(db: Firestore, order: Order, updatedAt: string) {
  await Promise.all([
    db.collection("orders").doc(order.id).update({ status: "delivered", updatedAt }),
    incrementSellerSalesCount(order.sellerId),
  ]);

  if (order.paymentType !== "crypto") return;

  const escrowSnap = await db
    .collection("escrows")
    .where("orderId", "==", order.id)
    .limit(1)
    .get();
  if (escrowSnap.empty) return;

  const escrowStatus = escrowSnap.docs[0]!.data().status;
  if (escrowStatus === "shipped" || escrowStatus === "funds_locked") {
    await escrowSnap.docs[0]!.ref.update({
      status: "released",
      updatedAt,
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!verifyCronSecret(request)) return jsonError("No autorizado", 401);
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const db = getAdminDb();
    const now = new Date();

    const [openDisputes, negotiating, shippedOrders] = await Promise.all([
      db.collection("disputes").where("status", "in", ["opened", "negotiating"]).get(),
      db
        .collection("disputes")
        .where("status", "in", ["opened", "negotiating", "escalated"])
        .get(),
      db.collection("orders").where("status", "==", "shipped").get(),
    ]);

    const toEscalate = openDisputes.docs.filter((doc) => {
      const dispute = doc.data();
      return dispute.respondBy && now > new Date(dispute.respondBy);
    });
    await Promise.all(
      toEscalate.map((doc) =>
        escalateDispute(
          doc.id,
          "Plazo de respuesta del vendedor vencido. Disputa escalada a mediación.",
        ),
      ),
    );

    const expiredProposals = negotiating.docs.filter((doc) => {
      const dispute = doc.data();
      if (!dispute.activeProposalId || !dispute.proposalRespondBy) return false;
      return now > new Date(dispute.proposalRespondBy);
    });
    await Promise.all(
      expiredProposals.map((doc) => {
        const dispute = doc.data();
        return expireProposal(db, doc.id, String(dispute.activeProposalId), now);
      }),
    );

    const disputeIds = [
      ...new Set(
        shippedOrders.docs
          .map((doc) => doc.data().disputeId as string | undefined)
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    const disputes = await Promise.all(disputeIds.map((id) => getDisputeById(id)));
    const disputesById = new Map(
      disputeIds.map((id, index) => [id, disputes[index] ?? null]),
    );

    const ordersToRelease: Order[] = [];
    for (const doc of shippedOrders.docs) {
      const order = { id: doc.id, ...doc.data() } as Order;
      if (
        order.disputeId &&
        isBlockingDispute(disputesById.get(order.disputeId) ?? null)
      ) {
        continue;
      }

      const releaseAfter = getOrderReleaseAfter(order);
      if (!releaseAfter || now < releaseAfter) continue;
      ordersToRelease.push(order);
    }

    const updatedAt = now.toISOString();
    await Promise.all(
      ordersToRelease.map((order) => autoReleaseOrder(db, order, updatedAt)),
    );

    return jsonOk({
      escalated: toEscalate.length,
      proposalsExpired: expiredProposals.length,
      autoReleased: ordersToRelease.length,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
