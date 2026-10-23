import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { canEditListing } from "@/lib/auth/ownership";
import { requireSellerVerified } from "@/lib/marketplace/require-seller-verified";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import { revalidateListingChange } from "@/lib/marketplace/revalidate-catalog";

const schema = z.object({
  status: z.enum(["active", "pending", "draft", "sold"]),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);
    const authUser = requirePermissionUser(
      await getRequestUser(request),
      "listings.edit.own",
    );

    const { id } = await params;
    const { status } = schema.parse(await request.json());

    const listingRef = getAdminDb().collection("listings").doc(id);
    const listingSnap = await listingRef.get();
    if (!listingSnap.exists) return jsonError("Publicación no encontrada", 404);

    const listing = listingSnap.data()!;
    if (!canEditListing(authUser, { sellerId: String(listing.sellerId) })) {
      return jsonError("No autorizado", 403);
    }

    if (status === "active" || status === "pending") {
      const sellerId = authUser.sellerId;
      if (!sellerId) return jsonError("Perfil de vendedor no encontrado", 400);
      await requireSellerVerified(sellerId);
    }

    await listingRef.update({ status });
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
