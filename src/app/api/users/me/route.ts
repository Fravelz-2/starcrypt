import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { normalizeUserProfile } from "@/lib/auth/display-name";
import { normalizeDisplayPreferences } from "@/lib/marketplace/currency-defaults";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import type { User } from "@/types/user";

export async function GET(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = await getRequestUser(request);
    if (!authUser) return jsonError("No autorizado", 401);

    const snapshot = await getAdminDb().collection("users").doc(authUser.uid).get();
    if (!snapshot.exists) return jsonError("Perfil no encontrado", 404);

    const profile = snapshot.data() as User;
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
