import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";

const schema = z.object({
  status: z.enum(["completed", "dismissed"]),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requirePermissionUser(await getRequestUser(request), "users.manage");
    const { id } = await params;
    const { status } = schema.parse(await request.json());

    const requestRef = getAdminDb().collection("data_deletion_requests").doc(id);
    const requestSnap = await requestRef.get();
    if (!requestSnap.exists) {
      return jsonError("Solicitud de borrado no encontrada", 404);
    }

    await requestRef.update({
      status,
      resolvedAt: new Date().toISOString(),
      resolvedBy: user.uid,
    });
    await getAdminDb().collection("admin_audit").doc(`audit-${Date.now()}`).set({
      action: "data_deletion_request_status",
      requestId: id,
      status,
      adminId: user.uid,
      createdAt: new Date().toISOString(),
    });

    return jsonOk({ ok: true, status });
  } catch (error) {
    return handleApiError(error);
  }
}
