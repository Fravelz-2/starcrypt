import { z } from "zod";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import { revalidateListingChange } from "@/lib/marketplace/revalidate-catalog";
import type { NextRequest } from "next/server";

const schema = z.object({
  status: z.enum(["active", "pending", "draft", "sold"]),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requirePermissionUser(
      await getRequestUser(request),
      "listings.moderate",
    );
    const { id } = await params;
    const { status } = schema.parse(await request.json());

    const listingRef = getAdminDb().collection("listings").doc(id);
    const listingSnap = await listingRef.get();
    if (!listingSnap.exists) return jsonError("Publicación no encontrada", 404);

    const listing = listingSnap.data()!;

    await listingRef.update({ status });
    await getAdminDb().collection("admin_audit").doc(`audit-${Date.now()}`).set({
      action: "listing_status",
      listingId: id,
      status,
      adminId: user.uid,
      createdAt: new Date().toISOString(),
    });

    revalidateListingChange({
      id,
      slug: String(listing.slug),
      sellerId: String(listing.sellerId),
    });

    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
