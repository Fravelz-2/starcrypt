import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import {
  accountRolesToAssignedRoleIds,
  signupPreferenceToRoles,
  type AccountRole,
  type SignupRolePreference,
} from "@/lib/auth/roles";
import { syncUserAuthorizationClaims } from "@/lib/auth/sync-user-claims";
import { normalizeUserProfile, resolveDisplayName } from "@/lib/auth/display-name";
import {
  DEFAULT_DISPLAY_PREFERENCES,
  normalizeDisplayPreferences,
} from "@/lib/marketplace/currency-defaults";
import { getRequestUser } from "@/lib/firebase/server-auth";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { buildSellerCreatePayload } from "@/lib/marketplace/build-seller-create-payload";
import { mergeSellerDocPreservingVerification } from "@/lib/marketplace/merge-seller-doc";
import { sellerIdFromUid } from "@/lib/firestore/utils";
import { resolveSellerSlugForCreation } from "@/lib/firestore/seller-slug";
import { TERMS_VERSION } from "@/lib/legal/constants";
import type { User } from "@/types/user";

const signupRolePreferenceSchema = z.enum(["buyer", "seller", "both"]);
const accountRolesSchema = z
  .array(z.enum(["buyer", "seller"]))
  .min(1)
  .max(2);

const bootstrapBodySchema = z.object({
  name: z.string().optional(),
  rolePreference: signupRolePreferenceSchema.optional(),
  roles: accountRolesSchema.optional(),
  recordTermsAcceptance: z.boolean().optional(),
});

function resolveBootstrapRoles(
  rolePreference?: SignupRolePreference,
  accountRoles?: AccountRole[],
): AccountRole[] {
  if (accountRoles?.length) return accountRoles;
  return signupPreferenceToRoles(rolePreference ?? "buyer");
}

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = await getRequestUser(request);
    if (!authUser) return jsonError("No autorizado", 401);

    const parsed = bootstrapBodySchema.safeParse(
      await request.json().catch(() => ({})),
    );
    if (!parsed.success) return jsonError("Datos de registro inválidos", 400);

    const { name: rawName, rolePreference, roles, recordTermsAcceptance } = parsed.data;
    const name = resolveDisplayName({
      name: rawName,
      email: authUser.email ?? "",
    });
    const accountRoles = resolveBootstrapRoles(rolePreference, roles);

    const ref = getAdminDb().collection("users").doc(authUser.uid);
    const existing = await ref.get();
    const now = new Date().toISOString();
    const termsFields = recordTermsAcceptance
      ? { acceptedTermsAt: now, termsVersion: TERMS_VERSION }
      : {};

    if (!existing.exists) {
      const assignedRoleIds = accountRolesToAssignedRoleIds(accountRoles);
      await ref.set({
        id: authUser.uid,
        firebaseUid: authUser.uid,
        email: authUser.email ?? "",
        name,
        roles: accountRoles,
        assignedRoleIds,
        directPermissions: [],
        permissionVersion: 1,
        sellerId: sellerIdFromUid(authUser.uid),
        preferences: DEFAULT_DISPLAY_PREFERENCES,
        createdAt: now,
        ...termsFields,
      });
      await syncUserAuthorizationClaims(authUser.uid, assignedRoleIds, 1);
      if (accountRoles.includes("seller")) {
        const db = getAdminDb();
        const sellerId = sellerIdFromUid(authUser.uid);
        const slug = await resolveSellerSlugForCreation(
          db,
          name,
          authUser.uid,
          sellerId,
        );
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
      }
    } else if (recordTermsAcceptance) {
      await ref.set(termsFields, { merge: true });
    }
    const profile = (await ref.get()).data() as User;
    return jsonOk({
      user: normalizeUserProfile({
        ...profile,
        preferences: normalizeDisplayPreferences(profile.preferences),
      }),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
