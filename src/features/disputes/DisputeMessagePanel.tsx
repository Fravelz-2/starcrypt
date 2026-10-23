import type { RefObject } from "react";

import { DisputeProposalCard } from "@/features/disputes/DisputeProposalCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import {
  DISPUTE_PROPOSAL_KIND_LABELS,
  type DisputeMessage,
  type DisputeProposalKind,
} from "@/types/dispute";

type DisputeMessagePanelProps = {
  messages: DisputeMessage[];
  userId: string;
  isClosed: boolean;
  activeProposal: DisputeMessage | undefined;
  viewerRole: "staff" | "buyer" | "seller";
  text: string;
  sending: boolean;
  error: string | null;
  bottomRef: RefObject<HTMLDivElement | null>;
  onTextChange: (value: string) => void;
  onSend: () => void;
  onProposal: (kind: DisputeProposalKind, amount?: number) => void;
  onRespondProposal: (proposalId: string, action: "accept" | "reject") => void;
};

export function DisputeMessagePanel({
  messages,
  userId,
  isClosed,
  activeProposal,
  viewerRole,
  text,
  sending,
  error,
  bottomRef,
  onTextChange,
  onSend,
  onProposal,
  onRespondProposal,
}: DisputeMessagePanelProps) {
  return (
    <div className="rounded-lg border border-sc-border bg-sc-surface">
      <div className="max-h-[420px] space-y-3 overflow-y-auto p-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "rounded-lg px-3 py-2 text-sm",
              msg.type === "system" && "bg-sc-bg-elevated text-sc-text-muted italic",
              msg.senderRole === "buyer" &&
                msg.type !== "system" &&
                "mr-0 ml-0 bg-sc-bg sm:mr-8",
              msg.senderRole === "seller" &&
                msg.type !== "system" &&
                "mr-0 ml-0 bg-sc-bg-elevated sm:ml-8",
              msg.senderRole === "staff" &&
                msg.type !== "system" &&
                "border border-sc-yellow/30 bg-sc-bg",
            )}
          >
            {msg.type === "proposal" ? (
              <DisputeProposalCard
                message={msg}
                canRespond={
                  !isClosed &&
                  msg.proposalStatus === "pending" &&
                  msg.senderId !== userId
                }
                onAccept={() => onRespondProposal(msg.id, "accept")}
                onReject={() => onRespondProposal(msg.id, "reject")}
                disabled={sending}
              />
            ) : (
              <>
                {msg.type !== "system" && (
                  <p className="mb-1 text-xs font-medium text-sc-text-muted">
                    {msg.senderRole === "buyer"
                      ? "Comprador"
                      : msg.senderRole === "seller"
                        ? "Vendedor"
                        : "Soporte"}
                  </p>
                )}
                <p className="text-sc-text">{msg.body}</p>
              </>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {!isClosed && !activeProposal && viewerRole !== "staff" && (
        <div className="flex flex-wrap gap-2 border-t border-sc-border p-4">
          {(Object.keys(DISPUTE_PROPOSAL_KIND_LABELS) as DisputeProposalKind[]).map(
            (kind) => (
              <Button
                key={kind}
                variant="outline"
                size="sm"
                disabled={sending}
                onClick={() => {
                  if (kind === "partial_refund") {
                    const raw = window.prompt("Monto del reembolso parcial (EUR):");
                    const amount = raw ? parseFloat(raw) : NaN;
                    if (!amount || amount <= 0) return;
                    onProposal(kind, amount);
                  } else {
                    onProposal(kind);
                  }
                }}
              >
                {DISPUTE_PROPOSAL_KIND_LABELS[kind]}
              </Button>
            ),
          )}
        </div>
      )}

      {!isClosed && (
        <div className="flex flex-col gap-2 border-t border-sc-border p-4 sm:flex-row">
          <Input
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder="Escribe un mensaje…"
            className="min-w-0 flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
          />
          <Button
            className="w-full sm:w-auto"
            onClick={onSend}
            disabled={sending || !text.trim()}
          >
            Enviar
          </Button>
        </div>
      )}

      {error && <p className="px-4 pb-4 text-sm text-sc-negative">{error}</p>}
    </div>
  );
}
