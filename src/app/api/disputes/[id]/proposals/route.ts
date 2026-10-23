import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { createDisputeProposal, DisputeError } from "@/lib/disputes/server";
import { isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requireUser } from "@/lib/firebase/server-auth";

const schema = z.object({
  kind: z.enum([
    "full_refund",
    "partial_refund",
    "release_to_seller",
    "return_and_refund",
  ]),
  amount: z.number().positive().optional(),
  message: z.string().trim().max(500).optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requireUser(await getRequestUser(request));
    const { id } = await params;
    const proposal = schema.parse(await request.json());

    const message = await createDisputeProposal(user, id, proposal);
    return jsonOk({ message });
  } catch (error) {
    if (error instanceof DisputeError) return jsonError(error.message, 400);
    return handleApiError(error);
  }
}
