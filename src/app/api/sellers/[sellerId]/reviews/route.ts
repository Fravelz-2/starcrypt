import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { isOrderReviewable } from "@/lib/marketplace/review-eligibility";
import { nextSellerRatingAggregate } from "@/lib/marketplace/seller-rating";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";
import type { OrderStatus } from "@/types/order";

const bodySchema = z.object({
  orderId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional(),
});

type RouteContext = { params: Promise<{ sellerId: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = await getRequestUser(request);
    if (!authUser) return jsonError("No autorizado", 401);

    const { sellerId } = await context.params;
    const parsed = bodySchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) return jsonError("Valoración inválida", 400);

    const { orderId, rating, comment } = parsed.data;
    const db = getAdminDb();
    const orderSnap = await db.collection("orders").doc(orderId).get();
    if (!orderSnap.exists) return jsonError("Pedido no encontrado", 404);

    const order = orderSnap.data()!;
    if (order.buyerId !== authUser.uid) return jsonError("No autorizado", 403);
    if (order.sellerId !== sellerId) {
      return jsonError("El pedido no pertenece a este vendedor", 400);
    }
    if (!isOrderReviewable(order.status as OrderStatus)) {
      return jsonError("Solo puedes valorar pedidos entregados", 400);
    }

    const duplicate = await db
      .collection("seller_reviews")
      .where("orderId", "==", orderId)
      .limit(1)
      .get();
    if (!duplicate.empty) return jsonError("Ya valoraste este pedido", 409);

    const now = new Date().toISOString();
    const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await db
      .collection("seller_reviews")
      .doc(reviewId)
      .set({
        id: reviewId,
        sellerId,
        buyerId: authUser.uid,
        orderId,
        rating,
        ...(comment ? { comment } : {}),
        createdAt: now,
      });

    const sellerRef = db.collection("sellers").doc(sellerId);
    const sellerSnap = await sellerRef.get();
    const sellerData = sellerSnap.data() ?? {};
    const aggregate = nextSellerRatingAggregate(
      Number(sellerData.rating ?? 0),
      Number(sellerData.reviewCount ?? 0),
      rating,
    );
    await sellerRef.set(
      {
        rating: aggregate.rating,
        reviewCount: aggregate.reviewCount,
      },
      { merge: true },
    );

    return jsonOk({
      reviewId,
      sellerRating: aggregate.rating,
      reviewCount: aggregate.reviewCount,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
