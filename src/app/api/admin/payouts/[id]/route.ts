import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { revalidateAdminMetrics } from "@/lib/admin/metrics";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import type { NextRequest } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requirePermissionUser(
      await getRequestUser(request),
      "payouts.approve",
    );
    const { id } = await params;
    const body = (await request.json()) as { action?: string };
    const status = body.action === "reject" ? "pending" : "completed";

    await getAdminDb().collection("payouts").doc(id).update({ status });
    await getAdminDb().collection("admin_audit").doc(`audit-${Date.now()}`).set({
      action: "payout_review",
      payoutId: id,
      status,
      adminId: user.uid,
      createdAt: new Date().toISOString(),
    });

    revalidateAdminMetrics();
    return jsonOk({ ok: true, status });
  } catch (error) {
    return handleApiError(error);
  }
}
