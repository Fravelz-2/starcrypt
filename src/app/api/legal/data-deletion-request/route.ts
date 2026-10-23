import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requireUser } from "@/lib/firebase/server-auth";

const schema = z.object({
  reason: z.string().min(5).max(500).optional(),
});

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = requireUser(await getRequestUser(request));
    const parsed = schema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) return jsonError("Solicitud inválida", 400);

    const userSnap = await getAdminDb().collection("users").doc(authUser.uid).get();
    if (!userSnap.exists) return jsonError("Usuario no encontrado", 404);

    const user = userSnap.data()!;
    const id = `deletion-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    await getAdminDb()
      .collection("data_deletion_requests")
      .doc(id)
      .set({
        id,
        userId: authUser.uid,
        email: user.email ?? authUser.email ?? "",
        reason: parsed.data.reason ?? "",
        status: "pending",
        createdAt: new Date().toISOString(),
      });

    await getAdminDb().collection("admin_audit").doc(`audit-${Date.now()}`).set({
      action: "data_deletion_request",
      requestId: id,
      userId: authUser.uid,
      createdAt: new Date().toISOString(),
    });

    return jsonOk({ id });
  } catch (error) {
    return handleApiError(error);
  }
}
