import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { normalizeUserProfile } from "@/lib/auth/display-name";
import {
  normalizeDisplayPreferences,
  DEFAULT_DISPLAY_PREFERENCES,
} from "@/lib/marketplace/currency-defaults";
import { displayPreferencesSchema } from "@/lib/marketplace/display-preferences-schema";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import type { User, UserDisplayPreferences } from "@/types/user";

function mergePreferences(
  current: UserDisplayPreferences | undefined,
  patch: Partial<UserDisplayPreferences>,
): UserDisplayPreferences {
  return normalizeDisplayPreferences({
    ...normalizeDisplayPreferences(current),
    ...patch,
  });
}

export async function GET(request: NextRequest) {
  try {
    if (!isAdminConfigured()) {
      return jsonOk({ preferences: DEFAULT_DISPLAY_PREFERENCES });
    }

    const authUser = await getRequestUser(request);
    if (!authUser) return jsonError("No autorizado", 401);

    const snapshot = await getAdminDb().collection("users").doc(authUser.uid).get();
    if (!snapshot.exists) {
      return jsonOk({ preferences: DEFAULT_DISPLAY_PREFERENCES });
    }

    const profile = snapshot.data() as User;
    return jsonOk({
      preferences: normalizeDisplayPreferences(profile.preferences),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = await getRequestUser(request);
    if (!authUser) return jsonError("No autorizado", 401);

    const parsed = displayPreferencesSchema.safeParse(
      await request.json().catch(() => ({})),
    );
    if (!parsed.success) return jsonError("Preferencias inválidas", 400);

    const ref = getAdminDb().collection("users").doc(authUser.uid);
    const snapshot = await ref.get();
    if (!snapshot.exists) return jsonError("Usuario no encontrado", 404);

    const current = snapshot.data() as User;
    const preferences = mergePreferences(current.preferences, parsed.data);
    await ref.update({ preferences });

    const profile = (await ref.get()).data() as User;
    return jsonOk({
      preferences,
      user: normalizeUserProfile(profile),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
