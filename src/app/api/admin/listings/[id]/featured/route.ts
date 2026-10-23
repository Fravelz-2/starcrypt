import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import { revalidateListingChange } from "@/lib/marketplace/revalidate-catalog";

const schema = z.object({
  featured: z.boolean(),
});

export async function PATCH(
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
    const { featured } = schema.parse(await request.json());

    const listingRef = getAdminDb().collection("listings").doc(id);
    const listingSnap = await listingRef.get();
    if (!listingSnap.exists) return jsonError("Publicación no encontrada", 404);

    const listing = listingSnap.data()!;

    await listingRef.update({ featured });
    await getAdminDb().collection("admin_audit").doc(`audit-${Date.now()}`).set({
      action: "listing_featured",
      listingId: id,
      featured,
      adminId: user.uid,
      createdAt: new Date().toISOString(),
    });

    revalidateListingChange({
      id,
      slug: String(listing.slug),
      sellerId: String(listing.sellerId),
    });

    return jsonOk({ ok: true, featured });
  } catch (error) {
    return handleApiError(error);
  }
}
