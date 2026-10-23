import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { resolveDisplayName } from "@/lib/auth/display-name";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requireUser } from "@/lib/firebase/server-auth";
import { buildSellerCreatePayload } from "@/lib/marketplace/build-seller-create-payload";
import { mergeSellerDocPreservingVerification } from "@/lib/marketplace/merge-seller-doc";
import { sellerIdFromUid } from "@/lib/firestore/utils";
import { resolveSellerSlugForCreation } from "@/lib/firestore/seller-slug";
import type { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = requireUser(await getRequestUser(request));

    const sellerId = sellerIdFromUid(authUser.uid);
    const userSnap = await getAdminDb().collection("users").doc(authUser.uid).get();
    const userData = userSnap.data();
    const name = resolveDisplayName({
      name: userData?.name as string | undefined,
      email: authUser.email ?? "",
    });

    const db = getAdminDb();
    const slug = await resolveSellerSlugForCreation(db, name, authUser.uid, sellerId);

    await mergeSellerDocPreservingVerification(
      db,
      sellerId,
      buildSellerCreatePayload({
        sellerId,
        slug,
        name,
        ownerId: authUser.uid,
      }),
    );

    return jsonOk({ sellerId });
  } catch (error) {
    return handleApiError(error);
  }
}
