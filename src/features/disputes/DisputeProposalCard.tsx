"use client";

import { Button } from "@/components/ui/button";
import { formatFiatPrice } from "@/lib/format-price";
import { DISPUTE_PROPOSAL_KIND_LABELS, type DisputeMessage } from "@/types/dispute";

type DisputeProposalCardProps = {
  message: DisputeMessage;
  canRespond: boolean;
  onAccept: () => void;
  onReject: () => void;
  disabled?: boolean;
};

export function DisputeProposalCard({
  message,
  canRespond,
  onAccept,
  onReject,
  disabled,
}: DisputeProposalCardProps) {
  const kind = message.proposal?.kind;
  const label = kind ? DISPUTE_PROPOSAL_KIND_LABELS[kind] : "Propuesta";

  return (
    <div className="space-y-2">
      <p className="font-medium text-sc-text">{label}</p>
      {message.proposal?.amount !== undefined && (
        <p className="text-sm text-sc-text-muted">
          Monto: {formatFiatPrice({ amount: message.proposal.amount, currency: "EUR" })}
        </p>
      )}
      {message.body && <p className="text-sm text-sc-text">{message.body}</p>}
      <p className="text-xs text-sc-text-muted">
        Estado:{" "}
        {message.proposalStatus === "pending"
          ? "Pendiente de respuesta"
          : message.proposalStatus === "accepted"
            ? "Aceptada"
            : message.proposalStatus === "rejected"
              ? "Rechazada"
              : "Expirada"}
      </p>
      {canRespond && (
        <div className="flex gap-2 pt-1">
          <Button size="sm" onClick={onAccept} disabled={disabled}>
            Aceptar
          </Button>
          <Button size="sm" variant="secondary" onClick={onReject} disabled={disabled}>
            Rechazar
          </Button>
        </div>
      )}
    </div>
  );
}
