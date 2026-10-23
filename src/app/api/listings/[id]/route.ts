import { FieldValue } from "firebase-admin/firestore";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { canEditListing } from "@/lib/auth/ownership";
import { isListingImageUrl } from "@/lib/blob/url";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import { listingFromDoc } from "@/lib/marketplace/firestore-mappers";
import { validateListingContent } from "@/lib/legal/prohibited-content";
import { revalidateListingChange } from "@/lib/marketplace/revalidate-catalog";
import { MAX_LISTING_STOCK } from "@/lib/marketplace/listing-status";

const updateSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  categoryId: z.string().min(1),
  priceFiat: z.number().positive(),
  priceCrypto: z.number().positive().optional(),
  cryptoSymbol: z.enum(["USDT", "USDC", "BTC", "ETH"]).optional(),
  paymentMethods: z.array(z.enum(["fiat", "crypto"])).min(1),
  stock: z.number().int().min(1).max(MAX_LISTING_STOCK),
  images: z
    .array(z.string().refine(isListingImageUrl, "URL de imagen inválida"))
    .min(1)
    .max(5),
});

const EDITABLE_STATUSES = new Set(["draft", "pending", "active"]);

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = requirePermissionUser(
      await getRequestUser(request),
      "listings.edit.own",
    );

    const { id } = await params;
    const parsed = updateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Datos de publicación inválidos", 400);

    const listingRef = getAdminDb().collection("listings").doc(id);
    const listingSnap = await listingRef.get();
    if (!listingSnap.exists) return jsonError("Publicación no encontrada", 404);

    const current = listingSnap.data()!;
    if (!canEditListing(authUser, { sellerId: String(current.sellerId) })) {
      return jsonError("No autorizado", 403);
    }

    const status = String(current.status);
    if (!EDITABLE_STATUSES.has(status)) {
      return jsonError("Esta publicación ya no se puede editar", 400);
    }

    const body = parsed.data;
    const contentError = validateListingContent(body.title, body.description);
    if (contentError) return jsonError(contentError, 400);

    const updates = {
      title: body.title,
      description: body.description,
      categoryId: body.categoryId,
      priceFiat: { amount: body.priceFiat, currency: "EUR" as const },
      paymentMethods: body.paymentMethods,
      stock: body.stock,
      images: body.images,
      updatedAt: new Date().toISOString(),
      ...(body.priceCrypto
        ? {
            priceCrypto: {
              amount: body.priceCrypto,
              symbol: body.cryptoSymbol ?? "USDT",
            },
          }
        : { priceCrypto: FieldValue.delete() }),
    };

    await listingRef.update(updates);

    const refreshed = await listingRef.get();
    const listing = listingFromDoc(id, refreshed.data()!);
    revalidateListingChange({
      id,
      slug: String(current.slug),
      sellerId: String(current.sellerId),
    });

    return jsonOk({ listing });
  } catch (error) {
    return handleApiError(error);
  }
}
