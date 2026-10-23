import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { adminResolveDispute, DisputeError } from "@/lib/disputes/server";
import { isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";

const schema = z.object({
  resolution: z.enum(["refund_buyer", "release_seller", "partial_refund"]),
  resolutionAmount: z.number().positive().optional(),
  staffNote: z.string().trim().max(1000).optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requirePermissionUser(
      await getRequestUser(request),
      "escrows.resolve",
    );
    const { id } = await params;
    const body = schema.parse(await request.json());

    if (body.resolution === "partial_refund" && !body.resolutionAmount) {
      return jsonError("Indica el monto del reembolso parcial", 400);
    }

    const dispute = await adminResolveDispute(user, id, body);
    return jsonOk({ dispute });
  } catch (error) {
    if (error instanceof DisputeError) return jsonError(error.message, 400);
    return handleApiError(error);
  }
}
