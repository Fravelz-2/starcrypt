import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";

const schema = z.object({
  status: z.enum(["resolved", "dismissed"]),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requirePermissionUser(
      await getRequestUser(request),
      "reports.resolve",
    );
    const { id } = await params;
    const { status } = schema.parse(await request.json());

    const reportRef = getAdminDb().collection("content_reports").doc(id);
    const reportSnap = await reportRef.get();
    if (!reportSnap.exists) return jsonError("Denuncia no encontrada", 404);

    await reportRef.update({
      status,
      resolvedAt: new Date().toISOString(),
      resolvedBy: user.uid,
    });
    await getAdminDb().collection("admin_audit").doc(`audit-${Date.now()}`).set({
      action: "content_report_status",
      reportId: id,
      status,
      adminId: user.uid,
      createdAt: new Date().toISOString(),
    });

    return jsonOk({ ok: true, status });
  } catch (error) {
    return handleApiError(error);
  }
}
