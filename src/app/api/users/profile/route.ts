import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { normalizeUserProfile } from "@/lib/auth/display-name";
import { isAllowedAvatarUrl } from "@/lib/auth/avatar-url";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import type { User } from "@/types/user";

const profileBodySchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    avatarUrl: z.url().optional(),
  })
  .refine((data) => data.name !== undefined || data.avatarUrl !== undefined, {
    message: "No hay cambios para guardar",
  });

export async function PATCH(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = await getRequestUser(request);
    if (!authUser) return jsonError("No autorizado", 401);

    const parsed = profileBodySchema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Datos de perfil inválidos", 400);

    const { name, avatarUrl } = parsed.data;
    if (avatarUrl !== undefined && !isAllowedAvatarUrl(avatarUrl)) {
      return jsonError("URL de avatar no permitida", 400);
    }
    const db = getAdminDb();
    const ref = db.collection("users").doc(authUser.uid);
    const snapshot = await ref.get();
    if (!snapshot.exists) return jsonError("Perfil no encontrado", 404);

    const updates: Record<string, string> = {};
    if (name !== undefined) updates.name = name;
    if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;

    await ref.update(updates);

    const profile = snapshot.data();
    if (profile?.sellerId) {
      const sellerUpdates: Record<string, string> = {};
      if (name !== undefined) sellerUpdates.name = name;
      if (avatarUrl !== undefined) sellerUpdates.avatar = avatarUrl;
      if (Object.keys(sellerUpdates).length > 0) {
        await db.collection("sellers").doc(profile.sellerId).update(sellerUpdates);
      }
    }

    const nextProfile = (await ref.get()).data() as User;
    return jsonOk({ user: normalizeUserProfile(nextProfile) });
  } catch (error) {
    return handleApiError(error);
  }
}
