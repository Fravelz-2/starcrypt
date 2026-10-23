import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { isListingImageUrl } from "@/lib/blob/url";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import { slugify } from "@/lib/firestore/utils";
import { validateListingContent } from "@/lib/legal/prohibited-content";
import { requireSellerVerified } from "@/lib/marketplace/require-seller-verified";
import { revalidateNewListing } from "@/lib/marketplace/revalidate-catalog";
import { MAX_LISTING_STOCK } from "@/lib/marketplace/listing-status";

const draftSchema = z.object({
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
    .max(5)
    .optional(),
  status: z.enum(["draft", "pending"]).default("pending"),
});

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = requirePermissionUser(
      await getRequestUser(request),
      "listings.create",
    );

    const parsed = draftSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Datos de publicación inválidos", 400);

    const draft = parsed.data;
    const contentError = validateListingContent(draft.title, draft.description);
    if (contentError) return jsonError(contentError, 400);

    const sellerId = authUser.sellerId;
    if (!sellerId) return jsonError("Perfil de vendedor no encontrado", 400);

    if (draft.status !== "draft") {
      await requireSellerVerified(sellerId);
    }
    const id = `listing-${Date.now()}`;
    const listing = {
      id,
      slug: `${slugify(draft.title)}-${Date.now().toString(36)}`,
      title: draft.title,
      description: draft.description,
      images: draft.images?.length
        ? draft.images
        : ["https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&q=80"],
      categoryId: draft.categoryId,
      sellerId,
      priceFiat: { amount: draft.priceFiat, currency: "EUR" as const },
      ...(draft.priceCrypto
        ? {
            priceCrypto: {
              amount: draft.priceCrypto,
              symbol: draft.cryptoSymbol ?? "USDT",
            },
          }
        : {}),
      paymentMethods: draft.paymentMethods,
      stock: draft.stock,
      status: draft.status,
      featured: false,
    };

    await getAdminDb().collection("listings").doc(id).set(listing);
    revalidateNewListing({ id, slug: listing.slug, sellerId: String(sellerId) });
    return jsonOk({ listing });
  } catch (error) {
    return handleApiError(error);
  }
}
