import { z } from "zod";
import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { DisputeError, openDispute } from "@/lib/disputes/server";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requireUser } from "@/lib/firebase/server-auth";
import type { Dispute } from "@/types/dispute";

const schema = z.object({
  orderId: z.string().min(1),
  reason: z.enum(["not_received", "not_as_described", "damaged", "other"]),
  reasonDetails: z.string().trim().min(10).max(1000),
});

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requireUser(await getRequestUser(request));
    const body = schema.parse(await request.json());
    const dispute = await openDispute(user, body);

    return jsonOk({ dispute });
  } catch (error) {
    if (error instanceof DisputeError) return jsonError(error.message, 400);
    return handleApiError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const user = requireUser(await getRequestUser(request));
    const orderId = request.nextUrl.searchParams.get("orderId");
    if (!orderId) return jsonError("orderId requerido", 400);

    const snap = await getAdminDb()
      .collection("disputes")
      .where("orderId", "==", orderId)
      .limit(1)
      .get();

    if (snap.empty) return jsonOk({ dispute: null });

    const doc = snap.docs[0]!;
    const dispute = { id: doc.id, ...doc.data() } as Dispute;

    const isBuyer = dispute.buyerId === user.uid;
    const isSeller = user.sellerId && dispute.sellerId === user.sellerId;
    const isStaff = user.permissions.has("escrows.view.any");

    if (!isBuyer && !isSeller && !isStaff) {
      return jsonError("No autorizado", 403);
    }

    return jsonOk({ dispute });
  } catch (error) {
    return handleApiError(error);
  }
}
