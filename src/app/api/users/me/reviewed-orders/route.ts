import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser } from "@/lib/firebase/server-auth";

export async function GET(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = await getRequestUser(request);
    if (!authUser) return jsonError("No autorizado", 401);

    const snapshot = await getAdminDb()
      .collection("seller_reviews")
      .where("buyerId", "==", authUser.uid)
      .get();

    const orderIds = snapshot.docs.map((doc) => doc.data().orderId as string);
    return jsonOk({ orderIds });
  } catch (error) {
    return handleApiError(error);
  }
}
