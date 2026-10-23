import { randomUUID } from "crypto";

import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { normalizeUserProfile, resolveDisplayName } from "@/lib/auth/display-name";
import { isBlobConfigured } from "@/lib/blob/enabled";
import {
  imageExtension,
  MAX_AVATAR_BYTES,
  resolveImageContentType,
} from "@/lib/blob/image-validation";
import { uploadImage } from "@/lib/blob/upload-image";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import { sellerIdFromUid } from "@/lib/firestore/utils";
import type { User } from "@/types/user";

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);
    if (!isBlobConfigured()) {
      return jsonError(
        "Vercel Blob no está configurado. Define BLOB_READ_WRITE_TOKEN en .env.local.",
        503,
      );
    }

    const authUser = await getRequestUser(request);
    if (!authUser) return jsonError("No autorizado", 401);

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) return jsonError("Archivo requerido", 400);
    if (file.size === 0) return jsonError("Archivo vacío", 400);
    if (file.size > MAX_AVATAR_BYTES) {
      return jsonError("La imagen debe pesar menos de 2 MB", 400);
    }

    const extension = imageExtension(file.name, file.type);
    if (!extension) {
      return jsonError("Usa una imagen JPG, PNG o WebP", 400);
    }

    const contentType = resolveImageContentType(extension, file.type);
    const buffer = Buffer.from(await file.arrayBuffer());
    const pathname = `profiles/${authUser.uid}/${Date.now()}-${randomUUID().slice(0, 8)}.${extension}`;
    const avatarUrl = await uploadImage(pathname, buffer, contentType);

    const db = getAdminDb();
    const ref = db.collection("users").doc(authUser.uid);
    const snapshot = await ref.get();
    if (!snapshot.exists) {
      const sellerId = sellerIdFromUid(authUser.uid);
      await ref.set({
        id: authUser.uid,
        firebaseUid: authUser.uid,
        email: authUser.email ?? "",
        name: resolveDisplayName({ email: authUser.email ?? "" }),
        roles: ["buyer"],
        sellerId,
        avatarUrl,
        createdAt: new Date().toISOString(),
      });
    } else {
      await ref.update({ avatarUrl });
    }

    const profile = (await ref.get()).data();
    if (profile?.sellerId) {
      await db
        .collection("sellers")
        .doc(profile.sellerId)
        .update({ avatar: avatarUrl });
    }

    const nextProfile = (await ref.get()).data() as User;
    return jsonOk({ user: normalizeUserProfile(nextProfile), avatarUrl });
  } catch (error) {
    return handleApiError(error);
  }
}
