import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import {
  assertDisputeAccess,
  DisputeError,
  escalateDispute,
  getDisputeById,
} from "@/lib/disputes/server";
import { isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requireUser } from "@/lib/firebase/server-auth";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requireUser(await getRequestUser(_request));
    const { id } = await params;

    const dispute = await getDisputeById(id);
    if (!dispute) return jsonError("Disputa no encontrada", 404);

    const role = assertDisputeAccess(user, dispute);
    if (role !== "buyer" && role !== "staff") {
      return jsonError("Solo el comprador o soporte puede escalar", 403);
    }

    if (dispute.status === "escalated" || dispute.status === "resolved") {
      return jsonOk({ dispute });
    }

    const reason =
      role === "staff"
        ? "Disputa escalada a mediación por soporte."
        : "El comprador solicitó mediación de Starcrypt.";

    const updated = await escalateDispute(id, reason);
    return jsonOk({ dispute: updated });
  } catch (error) {
    if (error instanceof DisputeError) return jsonError(error.message, 400);
    return handleApiError(error);
  }
}
