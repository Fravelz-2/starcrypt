import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import { revalidateSellerChange } from "@/lib/marketplace/revalidate-catalog";

const bodySchema = z.object({
  verified: z.boolean(),
});

type RouteContext = { params: Promise<{ sellerId: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requirePermissionUser(await getRequestUser(request), "sellers.verify");
    const { sellerId } = await context.params;
    const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) return jsonError("Datos inválidos", 400);

    const { verified } = parsed.data;
    const db = getAdminDb();
    const sellerRef = db.collection("sellers").doc(sellerId);
    const sellerSnap = await sellerRef.get();
    if (!sellerSnap.exists) return jsonError("Vendedor no encontrado", 404);

    const sellerData = sellerSnap.data()!;

    await sellerRef.set({ verified }, { merge: true });
    await db
      .collection("admin_audit")
      .doc(`audit-${Date.now()}`)
      .set({
        action: verified ? "seller_verified" : "seller_unverified",
        sellerId,
        verified,
        adminId: user.uid,
        createdAt: new Date().toISOString(),
      });

    revalidateSellerChange({
      id: sellerId,
      slug: String(sellerData.slug ?? sellerId),
    });

    return jsonOk({ sellerId, verified });
  } catch (error) {
    return handleApiError(error);
  }
}
