export type DisputeReason = "not_received" | "not_as_described" | "damaged" | "other";

export type DisputeStatus =
  "opened" | "negotiating" | "agreed" | "escalated" | "resolved" | "cancelled";

export type DisputeResolution = "refund_buyer" | "release_seller" | "partial_refund";

export type DisputeProposalKind =
  "full_refund" | "partial_refund" | "release_to_seller" | "return_and_refund";

export type DisputeMessageType = "text" | "proposal" | "system";

export type DisputeSenderRole = "buyer" | "seller" | "staff";

export type DisputeProposalStatus = "pending" | "accepted" | "rejected" | "expired";

export type DisputeProposal = {
  kind: DisputeProposalKind;
  amount?: number;
  message?: string;
};

export type Dispute = {
  id: string;
  orderId: string;
  buyerId: string;
  sellerId: string;
  escrowId?: string;
  listingTitle: string;
  listingSlug: string;
  reason: DisputeReason;
  reasonDetails: string;
  status: DisputeStatus;
  openedBy: "buyer";
  respondBy: string;
  proposalRespondBy?: string;
  escalatedAt?: string;
  resolvedAt?: string;
  resolution?: DisputeResolution;
  resolutionAmount?: number;
  activeProposalId?: string;
  createdAt: string;
  updatedAt: string;
};

export type DisputeMessage = {
  id: string;
  senderId: string;
  senderRole: DisputeSenderRole;
  type: DisputeMessageType;
  body: string;
  proposal?: DisputeProposal;
  proposalStatus?: DisputeProposalStatus;
  createdAt: string;
};

export const DISPUTE_REASON_LABELS: Record<DisputeReason, string> = {
  not_received: "No recibí el producto",
  not_as_described: "No coincide con la descripción",
  damaged: "Producto dañado o defectuoso",
  other: "Otro motivo",
};

export const DISPUTE_STATUS_LABELS: Record<DisputeStatus, string> = {
  opened: "Abierta",
  negotiating: "En negociación",
  agreed: "Acuerdo alcanzado",
  escalated: "En mediación",
  resolved: "Resuelta",
  cancelled: "Cancelada",
};

export const DISPUTE_PROPOSAL_KIND_LABELS: Record<DisputeProposalKind, string> = {
  full_refund: "Reembolso total",
  partial_refund: "Reembolso parcial",
  release_to_seller: "Cerrar a favor del vendedor",
  return_and_refund: "Devolución y reembolso",
};
