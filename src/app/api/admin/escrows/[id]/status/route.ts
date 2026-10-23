import { z } from "zod";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import type { NextRequest } from "next/server";

const schema = z.object({
  status: z.enum([
    "awaiting_deposit",
    "funds_locked",
    "shipped",
    "released",
    "disputed",
    "refunded",
  ]),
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
    const { status } = schema.parse(await request.json());

    await getAdminDb()
      .collection("escrows")
      .doc(id)
      .update({ status, updatedAt: new Date().toISOString() });
    await getAdminDb().collection("admin_audit").doc(`audit-${Date.now()}`).set({
      action: "escrow_status",
      escrowId: id,
      status,
      adminId: user.uid,
      createdAt: new Date().toISOString(),
    });

    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
