import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { DisputeError, respondToDisputeProposal } from "@/lib/disputes/server";
import { isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requireUser } from "@/lib/firebase/server-auth";

const schema = z.object({
  action: z.enum(["accept", "reject"]),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; proposalId: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requireUser(await getRequestUser(request));
    const { id, proposalId } = await params;
    const { action } = schema.parse(await request.json());

    const result = await respondToDisputeProposal(user, id, proposalId, action);
    return jsonOk(result);
  } catch (error) {
    if (error instanceof DisputeError) return jsonError(error.message, 400);
    return handleApiError(error);
  }
}
