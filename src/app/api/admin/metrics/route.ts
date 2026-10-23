import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { fetchAdminMetrics } from "@/lib/admin/metrics";
import { isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    requirePermissionUser(await getRequestUser(request), "metrics.view");
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const metrics = await fetchAdminMetrics();
    if (!metrics) return jsonError("Backend no configurado", 503);

    return jsonOk(metrics);
  } catch (error) {
    return handleApiError(error);
  }
}
