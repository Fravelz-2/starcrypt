import type { NextRequest } from "next/server";

import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { permissionsToArray } from "@/lib/auth/authorize";
import { resolveUserAuthorization } from "@/lib/auth/resolve-permissions";
import { isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requireUser } from "@/lib/firebase/server-auth";

export async function GET(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const authUser = requireUser(await getRequestUser(request));
    const authorization = await resolveUserAuthorization(authUser.uid);

    return jsonOk({
      permissions: permissionsToArray(authorization),
      assignedRoleIds: authorization.assignedRoleIds,
      directPermissions: authorization.directPermissions,
      banned: authorization.banned,
      permissionVersion: authorization.permissionVersion,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
