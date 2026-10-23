import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import { writeAdminAudit } from "@/lib/admin/audit";
import { updateUserAuthorization } from "@/lib/auth/sync-user-claims";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import type { NextRequest } from "next/server";

/** @deprecated Use PATCH /api/admin/users/[id]/authorization */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    requirePermissionUser(await getRequestUser(request), "users.assign_roles");
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);

    const { id } = await params;
    const body = (await request.json()) as { admin?: boolean };
    const makeAdmin = body.admin !== false;

    const userRef = getAdminDb().collection("users").doc(id);
    const userSnap = await userRef.get();
    if (!userSnap.exists) return jsonError("Usuario no encontrado", 404);

    const existingAssigned =
      (userSnap.data()?.assignedRoleIds as string[] | undefined) ?? [];
    const accountRoles = existingAssigned.filter(
      (roleId) => roleId === "buyer" || roleId === "seller",
    );
    const staffRoles = existingAssigned.filter(
      (roleId) => roleId !== "buyer" && roleId !== "seller" && roleId !== "superadmin",
    );

    const assignedRoleIds = makeAdmin
      ? [...new Set([...accountRoles, ...staffRoles, "superadmin"])]
      : [...new Set([...accountRoles, ...staffRoles])];

    if (!assignedRoleIds.length) assignedRoleIds.push("buyer");

    const operator = requirePermissionUser(
      await getRequestUser(request),
      "users.assign_roles",
    );
    const { permissionVersion } = await updateUserAuthorization(id, {
      assignedRoleIds,
    });

    await writeAdminAudit({
      action: makeAdmin ? "user_promote_superadmin" : "user_demote_superadmin",
      adminId: operator.uid,
      targetId: id,
      details: { assignedRoleIds, permissionVersion },
    });

    return jsonOk({ ok: true, admin: makeAdmin, assignedRoleIds });
  } catch (error) {
    return handleApiError(error);
  }
}
