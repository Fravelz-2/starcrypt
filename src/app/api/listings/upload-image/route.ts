import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { isBlobConfigured } from "@/lib/blob/enabled";
import {
  imageExtension,
  MAX_LISTING_IMAGE_BYTES,
  resolveImageContentType,
  sanitizeFileStem,
} from "@/lib/blob/image-validation";
import { uploadImage } from "@/lib/blob/upload-image";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";

export async function POST(request: NextRequest) {
  try {
    if (!isBlobConfigured()) {
      return jsonError(
        "Vercel Blob no está configurado. Define BLOB_READ_WRITE_TOKEN en .env.local.",
        503,
      );
    }

    const authUser = requirePermissionUser(
      await getRequestUser(request),
      "listings.create",
    );

    const sellerId = authUser.sellerId;
    if (!sellerId) return jsonError("Perfil de vendedor no encontrado", 400);

    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) return jsonError("Archivo requerido", 400);
    if (file.size === 0) return jsonError("Archivo vacío", 400);
    if (file.size > MAX_LISTING_IMAGE_BYTES) {
      return jsonError("La imagen debe pesar menos de 5 MB", 400);
    }

    const extension = imageExtension(file.name, file.type);
    if (!extension) {
      return jsonError("Usa una imagen JPG, PNG o WebP", 400);
    }

    const contentType = resolveImageContentType(extension, file.type);
    const safeName = sanitizeFileStem(file.name);
    const pathname = `listings/${sellerId}/${Date.now()}-${safeName}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const url = await uploadImage(pathname, buffer, contentType);

    return jsonOk({ url });
  } catch (error) {
    return handleApiError(error);
  }
}
