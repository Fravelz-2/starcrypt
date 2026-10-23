import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { resolveDisplayName } from "@/lib/auth/display-name";
import { type AccountRole } from "@/lib/auth/roles";
import { updateSelfServiceAccountRoles } from "@/lib/auth/sync-user-claims";
import { DEFAULT_DISPLAY_PREFERENCES } from "@/lib/marketplace/currency-defaults";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requireUser } from "@/lib/firebase/server-auth";
import { buildSellerCreatePayload } from "@/lib/marketplace/build-seller-create-payload";
import { mergeSellerDocPreservingVerification } from "@/lib/marketplace/merge-seller-doc";
import { sellerIdFromUid } from "@/lib/firestore/utils";
import { resolveSellerSlugForCreation } from "@/lib/firestore/seller-slug";
import { isFirestoreUnavailable } from "@/lib/marketplace/catalog-fallback";

const bodySchema = z.object({
  roles: z
    .array(z.enum(["buyer", "seller"]))
    .min(1)
    .max(2),
});

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);
    const authUser = requireUser(await getRequestUser(request));

    const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) return jsonError("Roles inválidos", 400);

    const accountRoles = parsed.data.roles as AccountRole[];
    const userRef = getAdminDb().collection("users").doc(authUser.uid);
    const existing = await userRef.get();
    const sellerId = sellerIdFromUid(authUser.uid);
    const sellerName = resolveDisplayName({
      name: existing.data()?.name as string | undefined,
      email: authUser.email ?? "",
    });

    if (!existing.exists) {
      await userRef.set({
        id: authUser.uid,
        firebaseUid: authUser.uid,
        email: authUser.email ?? "",
        name: sellerName,
        roles: accountRoles,
        assignedRoleIds: accountRoles,
        directPermissions: [],
        permissionVersion: 1,
        sellerId,
        preferences: DEFAULT_DISPLAY_PREFERENCES,
        createdAt: new Date().toISOString(),
      });
    } else {
      const updates: Record<string, unknown> = {};
      if (accountRoles.includes("seller") && !existing.data()?.sellerId) {
        updates.sellerId = sellerId;
      }
      if (Object.keys(updates).length) await userRef.update(updates);
      await updateSelfServiceAccountRoles(authUser.uid, accountRoles);
    }

    if (accountRoles.includes("seller")) {
      const db = getAdminDb();
      const slug = await resolveSellerSlugForCreation(
        db,
        sellerName,
        authUser.uid,
        sellerId,
      );
      await mergeSellerDocPreservingVerification(
        db,
        sellerId,
        buildSellerCreatePayload({
          sellerId,
          slug,
          name: sellerName,
          ownerId: authUser.uid,
        }),
      );
    }

    const profile = (await userRef.get()).data();
    return jsonOk({
      user: profile,
      roles: profile?.assignedRoleIds ?? accountRoles,
    });
  } catch (error) {
    if (isFirestoreUnavailable(error)) {
      return jsonError(
        "Firebase ha agotado su cuota. Inténtalo más tarde o revisa el plan en la consola.",
        503,
      );
    }
    return handleApiError(error);
  }
}
