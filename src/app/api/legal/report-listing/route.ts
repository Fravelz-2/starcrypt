import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";

const schema = z.object({
  listingId: z.string().min(1),
  listingSlug: z.string().min(1),
  listingTitle: z.string().min(1),
  reason: z.enum(["illegal", "counterfeit", "fraud", "ip_infringement", "other"]),
  details: z.string().min(10).max(2000),
});

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = await getRequestUser(request);
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Datos de denuncia inválidos", 400);

    const { listingId, listingSlug, listingTitle, reason, details } = parsed.data;
    const id = `report-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    await getAdminDb()
      .collection("content_reports")
      .doc(id)
      .set({
        id,
        listingId,
        listingSlug,
        listingTitle,
        reason,
        details,
        reporterId: authUser?.uid ?? null,
        reporterEmail: authUser?.email ?? null,
        status: "pending",
        createdAt: new Date().toISOString(),
      });

    if (authUser) {
      await getAdminDb().collection("admin_audit").doc(`audit-${Date.now()}`).set({
        action: "content_report",
        reportId: id,
        listingId,
        reporterId: authUser.uid,
        createdAt: new Date().toISOString(),
      });
    }

    return jsonOk({ id });
  } catch (error) {
    return handleApiError(error);
  }
}
