import { hasPermission } from "@/lib/auth/authorize";
import { getAdminDb } from "@/lib/firebase/admin";
import type { VerifiedUser } from "@/lib/firebase/server-auth";
import {
  DISPUTE_PROPOSAL_RESPONSE_HOURS,
  DISPUTE_SELLER_RESPONSE_DAYS,
} from "@/lib/disputes/constants";
import {
  addBusinessDays,
  addHours,
  canBuyerOpenDispute,
} from "@/lib/disputes/eligibility";
import {
  executeDisputeResolution,
  getEscrowIdForOrder,
  proposalKindToResolution,
} from "@/lib/disputes/resolution";
import type {
  Dispute,
  DisputeMessage,
  DisputeProposal,
  DisputeProposalKind,
  DisputeReason,
  DisputeSenderRole,
} from "@/types/dispute";
import type { Order } from "@/types/order";

export class DisputeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DisputeError";
  }
}

function disputeFromDoc(id: string, data: Record<string, unknown>): Dispute {
  return { id, ...data } as Dispute;
}

function disputeMessageFromDoc(
  id: string,
  data: Record<string, unknown>,
): DisputeMessage {
  return { id, ...data } as DisputeMessage;
}

export async function getDisputeById(disputeId: string): Promise<Dispute | null> {
  const snap = await getAdminDb().collection("disputes").doc(disputeId).get();
  if (!snap.exists) return null;
  return disputeFromDoc(snap.id, snap.data()!);
}

export async function getActiveDisputeForOrder(
  orderId: string,
): Promise<Dispute | null> {
  const snap = await getAdminDb()
    .collection("disputes")
    .where("orderId", "==", orderId)
    .where("status", "in", ["opened", "negotiating", "agreed", "escalated"])
    .limit(1)
    .get();
  if (snap.empty) return null;
  const doc = snap.docs[0]!;
  return disputeFromDoc(doc.id, doc.data());
}

function getDisputeParticipantRole(
  user: VerifiedUser,
  dispute: Dispute,
): DisputeSenderRole | null {
  if (hasPermission(user, "escrows.resolve")) return "staff";
  if (dispute.buyerId === user.uid) return "buyer";
  if (user.sellerId && dispute.sellerId === user.sellerId) return "seller";
  return null;
}

export function assertDisputeAccess(
  user: VerifiedUser,
  dispute: Dispute,
): DisputeSenderRole {
  const role = getDisputeParticipantRole(user, dispute);
  if (!role) throw new DisputeError("No autorizado");
  return role;
}

async function appendSystemMessage(
  disputeId: string,
  body: string,
): Promise<DisputeMessage> {
  return appendMessage(disputeId, {
    senderId: "system",
    senderRole: "staff",
    type: "system",
    body,
  });
}

export async function appendMessage(
  disputeId: string,
  input: {
    senderId: string;
    senderRole: DisputeSenderRole;
    type: DisputeMessage["type"];
    body: string;
    proposal?: DisputeProposal;
    proposalStatus?: DisputeMessage["proposalStatus"];
  },
): Promise<DisputeMessage> {
  const db = getAdminDb();
  const now = new Date().toISOString();
  const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const message: DisputeMessage = {
    id: msgId,
    senderId: input.senderId,
    senderRole: input.senderRole,
    type: input.type,
    body: input.body,
    createdAt: now,
    ...(input.proposal ? { proposal: input.proposal } : {}),
    ...(input.proposalStatus ? { proposalStatus: input.proposalStatus } : {}),
  };

  await db
    .collection("disputes")
    .doc(disputeId)
    .collection("messages")
    .doc(msgId)
    .set(message);

  const disputeUpdate: Record<string, unknown> = { updatedAt: now };
  if (input.senderRole === "seller" || input.senderRole === "buyer") {
    const disputeSnap = await db.collection("disputes").doc(disputeId).get();
    if (disputeSnap.data()?.status === "opened") {
      disputeUpdate.status = "negotiating";
    }
  }
  await db.collection("disputes").doc(disputeId).update(disputeUpdate);

  return message;
}

export async function openDispute(
  user: VerifiedUser,
  input: { orderId: string; reason: DisputeReason; reasonDetails: string },
): Promise<Dispute> {
  if (user.uid === undefined) throw new DisputeError("No autorizado");

  const db = getAdminDb();
  const orderSnap = await db.collection("orders").doc(input.orderId).get();
  if (!orderSnap.exists) throw new DisputeError("Pedido no encontrado");

  const order = { id: orderSnap.id, ...orderSnap.data() } as Order;
  if (order.buyerId !== user.uid) throw new DisputeError("No autorizado");

  const existing = await getActiveDisputeForOrder(input.orderId);
  const eligibility = canBuyerOpenDispute(order, existing);
  if (!eligibility.ok) throw new DisputeError(eligibility.reason);

  const now = new Date();
  const respondBy = addBusinessDays(now, DISPUTE_SELLER_RESPONSE_DAYS).toISOString();
  const escrowId =
    order.paymentType === "crypto" ? await getEscrowIdForOrder(order.id) : null;

  if (escrowId) {
    const escrowSnap = await db.collection("escrows").doc(escrowId).get();
    const escrowStatus = escrowSnap.data()?.status;
    if (escrowStatus === "released" || escrowStatus === "refunded") {
      throw new DisputeError("El escrow ya fue cerrado");
    }
  }

  const disputeId = `disp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const createdAt = now.toISOString();

  const dispute: Dispute = {
    id: disputeId,
    orderId: order.id,
    buyerId: order.buyerId,
    sellerId: order.sellerId,
    ...(escrowId ? { escrowId } : {}),
    listingTitle: order.listingTitle,
    listingSlug: order.listingSlug,
    reason: input.reason,
    reasonDetails: input.reasonDetails.trim(),
    status: "opened",
    openedBy: "buyer",
    respondBy,
    createdAt,
    updatedAt: createdAt,
  };

  await db.collection("disputes").doc(disputeId).set(dispute);
  await db.collection("orders").doc(order.id).update({
    disputeId,
    updatedAt: createdAt,
  });

  if (escrowId) {
    await db.collection("escrows").doc(escrowId).update({
      status: "disputed",
      updatedAt: createdAt,
    });
  }

  await appendSystemMessage(
    disputeId,
    `Disputa abierta: ${input.reasonDetails.trim()}`,
  );

  return dispute;
}

export async function sendDisputeTextMessage(
  user: VerifiedUser,
  disputeId: string,
  body: string,
): Promise<DisputeMessage> {
  const dispute = await getDisputeById(disputeId);
  if (!dispute) throw new DisputeError("Disputa no encontrada");
  if (dispute.status === "resolved" || dispute.status === "cancelled") {
    throw new DisputeError("La disputa está cerrada");
  }

  const role = assertDisputeAccess(user, dispute);
  const trimmed = body.trim();
  if (trimmed.length < 1) throw new DisputeError("Mensaje vacío");

  return appendMessage(disputeId, {
    senderId: user.uid,
    senderRole: role,
    type: "text",
    body: trimmed,
  });
}

export async function createDisputeProposal(
  user: VerifiedUser,
  disputeId: string,
  proposal: DisputeProposal,
): Promise<DisputeMessage> {
  const dispute = await getDisputeById(disputeId);
  if (!dispute) throw new DisputeError("Disputa no encontrada");
  if (dispute.status === "resolved" || dispute.status === "cancelled") {
    throw new DisputeError("La disputa está cerrada");
  }
  if (dispute.status === "escalated" && !hasPermission(user, "escrows.resolve")) {
    throw new DisputeError("La disputa está en mediación; contacta a soporte");
  }

  const role = assertDisputeAccess(user, dispute);
  if (role === "staff") throw new DisputeError("Staff no puede crear propuestas");

  if (dispute.activeProposalId) {
    throw new DisputeError("Hay una propuesta pendiente; espera respuesta o recházala");
  }

  if (
    proposal.kind === "partial_refund" &&
    (!proposal.amount || proposal.amount <= 0)
  ) {
    throw new DisputeError("Indica un monto para el reembolso parcial");
  }

  const now = new Date();
  const proposalRespondBy = addHours(
    now,
    DISPUTE_PROPOSAL_RESPONSE_HOURS,
  ).toISOString();
  const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const createdAt = now.toISOString();

  const message: DisputeMessage = {
    id: msgId,
    senderId: user.uid,
    senderRole: role,
    type: "proposal",
    body: proposal.message?.trim() || DISPUTE_PROPOSAL_BODY[proposal.kind],
    proposal,
    proposalStatus: "pending",
    createdAt,
  };

  const db = getAdminDb();
  await db
    .collection("disputes")
    .doc(disputeId)
    .collection("messages")
    .doc(msgId)
    .set(message);

  await db
    .collection("disputes")
    .doc(disputeId)
    .update({
      activeProposalId: msgId,
      proposalRespondBy,
      status: dispute.status === "opened" ? "negotiating" : dispute.status,
      updatedAt: createdAt,
    });

  return message;
}

const DISPUTE_PROPOSAL_BODY: Record<DisputeProposalKind, string> = {
  full_refund: "Propongo un reembolso total.",
  partial_refund: "Propongo un reembolso parcial.",
  release_to_seller: "Propongo cerrar la disputa a favor del vendedor.",
  return_and_refund: "Propongo devolución del producto y reembolso.",
};

export async function respondToDisputeProposal(
  user: VerifiedUser,
  disputeId: string,
  proposalId: string,
  action: "accept" | "reject",
): Promise<{ dispute: Dispute; message: DisputeMessage }> {
  const dispute = await getDisputeById(disputeId);
  if (!dispute) throw new DisputeError("Disputa no encontrada");
  if (dispute.activeProposalId !== proposalId) {
    throw new DisputeError("Propuesta no activa");
  }

  const role = assertDisputeAccess(user, dispute);
  if (role === "staff") throw new DisputeError("Staff no puede responder propuestas");

  const db = getAdminDb();
  const msgRef = db
    .collection("disputes")
    .doc(disputeId)
    .collection("messages")
    .doc(proposalId);
  const msgSnap = await msgRef.get();
  if (!msgSnap.exists) throw new DisputeError("Propuesta no encontrada");

  const proposalMsg = disputeMessageFromDoc(msgSnap.id, msgSnap.data()!);
  if (proposalMsg.type !== "proposal" || proposalMsg.proposalStatus !== "pending") {
    throw new DisputeError("Propuesta no pendiente");
  }

  if (proposalMsg.senderId === user.uid) {
    throw new DisputeError("No puedes responder tu propia propuesta");
  }

  const now = new Date().toISOString();

  if (action === "reject") {
    await Promise.all([
      msgRef.update({ proposalStatus: "rejected" }),
      db.collection("disputes").doc(disputeId).update({
        activeProposalId: null,
        proposalRespondBy: null,
        status: "negotiating",
        updatedAt: now,
      }),
      appendSystemMessage(disputeId, "Propuesta rechazada."),
    ]);
    const updated = await getDisputeById(disputeId);
    return {
      dispute: updated!,
      message: { ...proposalMsg, proposalStatus: "rejected" },
    };
  }

  const resolution = proposalKindToResolution(
    proposalMsg.proposal!.kind,
    proposalMsg.proposal!.amount,
  );

  const [orderSnap] = await Promise.all([
    db.collection("orders").doc(dispute.orderId).get(),
    msgRef.update({ proposalStatus: "accepted" }),
    db.collection("disputes").doc(disputeId).update({
      status: "agreed",
      activeProposalId: null,
      proposalRespondBy: null,
      updatedAt: now,
    }),
    appendSystemMessage(disputeId, "Propuesta aceptada. Ejecutando resolución…"),
  ]);
  const order = { id: orderSnap.id, ...orderSnap.data() } as Order;

  await executeDisputeResolution(
    dispute,
    order,
    resolution,
    proposalMsg.proposal!.amount,
  );

  const updated = await getDisputeById(disputeId);
  return {
    dispute: updated!,
    message: { ...proposalMsg, proposalStatus: "accepted" },
  };
}

export async function escalateDispute(
  disputeId: string,
  reason: string,
): Promise<Dispute> {
  const db = getAdminDb();
  const dispute = await getDisputeById(disputeId);
  if (!dispute) throw new DisputeError("Disputa no encontrada");
  if (dispute.status === "resolved" || dispute.status === "cancelled") {
    return dispute;
  }

  const now = new Date().toISOString();
  await db.collection("disputes").doc(disputeId).update({
    status: "escalated",
    escalatedAt: now,
    updatedAt: now,
    activeProposalId: null,
    proposalRespondBy: null,
  });
  await appendSystemMessage(disputeId, reason);

  return (await getDisputeById(disputeId))!;
}

export async function adminResolveDispute(
  user: VerifiedUser,
  disputeId: string,
  input: {
    resolution: "refund_buyer" | "release_seller" | "partial_refund";
    resolutionAmount?: number;
    staffNote?: string;
  },
): Promise<Dispute> {
  if (!hasPermission(user, "escrows.resolve")) {
    throw new DisputeError("No autorizado");
  }

  const dispute = await getDisputeById(disputeId);
  if (!dispute) throw new DisputeError("Disputa no encontrada");
  if (dispute.status === "resolved") throw new DisputeError("Disputa ya resuelta");

  const db = getAdminDb();
  const orderSnap = await db.collection("orders").doc(dispute.orderId).get();
  const order = { id: orderSnap.id, ...orderSnap.data() } as Order;

  if (input.staffNote?.trim()) {
    await appendMessage(disputeId, {
      senderId: user.uid,
      senderRole: "staff",
      type: "text",
      body: input.staffNote.trim(),
    });
  }

  await executeDisputeResolution(
    dispute,
    order,
    input.resolution,
    input.resolutionAmount,
  );

  await db.collection("admin_audit").doc(`audit-${Date.now()}`).set({
    action: "dispute_resolve",
    disputeId,
    resolution: input.resolution,
    adminId: user.uid,
    createdAt: new Date().toISOString(),
  });

  return (await getDisputeById(disputeId))!;
}

export async function listDisputeMessages(
  disputeId: string,
): Promise<DisputeMessage[]> {
  const snap = await getAdminDb()
    .collection("disputes")
    .doc(disputeId)
    .collection("messages")
    .orderBy("createdAt", "asc")
    .get();
  return snap.docs.map((d) => disputeMessageFromDoc(d.id, d.data()));
}
