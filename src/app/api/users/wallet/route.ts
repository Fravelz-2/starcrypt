import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";

const walletBodySchema = z.object({
  walletAddress: z.string().min(1).max(128),
});

export async function PATCH(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = await getRequestUser(request);
    if (!authUser) return jsonError("No autorizado", 401);

    const parsed = walletBodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return jsonError("Dirección de wallet inválida", 400);

    const ref = getAdminDb().collection("users").doc(authUser.uid);
    const existing = await ref.get();
    if (!existing.exists) return jsonError("Perfil no encontrado", 404);

    await ref.update({ walletAddress: parsed.data.walletAddress });
    return jsonOk({ walletAddress: parsed.data.walletAddress });
  } catch (error) {
    return handleApiError(error);
  }
}
