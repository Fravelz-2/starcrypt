import { fetchApi } from "@/lib/api/fetch-json";
import type {
  Dispute,
  DisputeMessage,
  DisputeProposal,
  DisputeProposalKind,
  DisputeReason,
} from "@/types/dispute";

export async function openDispute(input: {
  orderId: string;
  reason: DisputeReason;
  reasonDetails: string;
}): Promise<Dispute> {
  const result = await fetchApi<{ dispute: Dispute }>("/api/disputes", {
    method: "POST",
    body: JSON.stringify(input),
  });
  if (!result.ok) throw new Error(result.error);
  return result.data.dispute;
}

export async function fetchDispute(disputeId: string): Promise<{
  dispute: Dispute;
  messages: DisputeMessage[];
}> {
  const result = await fetchApi<{ dispute: Dispute; messages: DisputeMessage[] }>(
    `/api/disputes/${disputeId}`,
  );
  if (!result.ok) throw new Error(result.error);
  return result.data;
}

export async function sendDisputeMessage(
  disputeId: string,
  body: string,
): Promise<DisputeMessage> {
  const result = await fetchApi<{ message: DisputeMessage }>(
    `/api/disputes/${disputeId}/messages`,
    {
      method: "POST",
      body: JSON.stringify({ body }),
    },
  );
  if (!result.ok) throw new Error(result.error);
  return result.data.message;
}

export async function createDisputeProposal(
  disputeId: string,
  proposal: DisputeProposal,
): Promise<DisputeMessage> {
  const result = await fetchApi<{ message: DisputeMessage }>(
    `/api/disputes/${disputeId}/proposals`,
    {
      method: "POST",
      body: JSON.stringify(proposal),
    },
  );
  if (!result.ok) throw new Error(result.error);
  return result.data.message;
}

export async function respondDisputeProposal(
  disputeId: string,
  proposalId: string,
  action: "accept" | "reject",
): Promise<{ dispute: Dispute; message: DisputeMessage }> {
  const result = await fetchApi<{ dispute: Dispute; message: DisputeMessage }>(
    `/api/disputes/${disputeId}/proposals/${proposalId}/respond`,
    {
      method: "POST",
      body: JSON.stringify({ action }),
    },
  );
  if (!result.ok) throw new Error(result.error);
  return result.data;
}

export async function escalateDispute(disputeId: string): Promise<Dispute> {
  const result = await fetchApi<{ dispute: Dispute }>(
    `/api/disputes/${disputeId}/escalate`,
    { method: "POST" },
  );
  if (!result.ok) throw new Error(result.error);
  return result.data.dispute;
}

export type { DisputeProposalKind, DisputeReason };
