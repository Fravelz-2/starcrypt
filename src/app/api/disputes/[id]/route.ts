import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import {
  assertDisputeAccess,
  DisputeError,
  getDisputeById,
  listDisputeMessages,
} from "@/lib/disputes/server";
import { isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requireUser } from "@/lib/firebase/server-auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requireUser(await getRequestUser(_request));
    const { id } = await params;

    const dispute = await getDisputeById(id);
    if (!dispute) return jsonError("Disputa no encontrada", 404);

    try {
      assertDisputeAccess(user, dispute);
    } catch (error) {
      if (error instanceof DisputeError) return jsonError(error.message, 403);
      throw error;
    }

    const messages = await listDisputeMessages(id);
    return jsonOk({ dispute, messages });
  } catch (error) {
    return handleApiError(error);
  }
}
