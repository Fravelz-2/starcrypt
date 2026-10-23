import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { normalizeUserProfile } from "@/lib/auth/display-name";
import { normalizeDisplayPreferences } from "@/lib/marketplace/currency-defaults";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import { TERMS_VERSION } from "@/lib/legal/constants";
import type { User } from "@/types/user";

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = await getRequestUser(request);
    if (!authUser) return jsonError("No autorizado", 401);

    const ref = getAdminDb().collection("users").doc(authUser.uid);
    const snap = await ref.get();
    if (!snap.exists) return jsonError("Usuario no encontrado", 404);

    const now = new Date().toISOString();
    await ref.set(
      { acceptedTermsAt: now, termsVersion: TERMS_VERSION },
      { merge: true },
    );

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
