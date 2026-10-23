import { z } from "zod";
import type { NextRequest } from "next/server";

import { writeAdminAudit } from "@/lib/admin/audit";
import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import {
  canAssignRolePermissions,
  canGrantPermissions,
  isSuperadmin,
} from "@/lib/auth/authorize";
import { getAllSystemRoles, isValidPermission } from "@/lib/auth/permission-catalog";
import { resolveUserAuthorization } from "@/lib/auth/resolve-permissions";
import { updateUserAuthorization } from "@/lib/auth/sync-user-claims";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import type { Permission } from "@/types/permissions";
import type { User } from "@/types/user";

const updateSchema = z.object({
  assignedRoleIds: z.array(z.string()).min(1),
  directPermissions: z.array(z.string()).optional(),
});

async function resolveRolePermissions(roleIds: string[]): Promise<Permission[]> {
  const systemRoles = getAllSystemRoles();
  const systemById = new Map(systemRoles.map((role) => [role.id, role]));
  const customRoleIds = roleIds.filter((roleId) => !systemById.has(roleId));

  const customSnaps = customRoleIds.length
    ? await Promise.all(
        customRoleIds.map((roleId) =>
          getAdminDb().collection("roles").doc(roleId).get(),
        ),
      )
    : [];
  const customById = new Map(
    customSnaps.flatMap((snap) => (snap.exists ? [[snap.id, snap] as const] : [])),
  );

  const permissions = new Set<Permission>();
  for (const roleId of roleIds) {
    const systemRole = systemById.get(roleId);
    if (systemRole) {
      for (const perm of systemRole.permissions) permissions.add(perm);
      continue;
    }
    const customSnap = customById.get(roleId);
    if (customSnap?.exists) {
      for (const perm of (customSnap.data()?.permissions ?? []) as Permission[]) {
        permissions.add(perm);
      }
    }
  }

  return [...permissions];
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);
    requirePermissionUser(await getRequestUser(_request), "users.assign_roles");

    const { id } = await params;
    const snap = await getAdminDb().collection("users").doc(id).get();
    if (!snap.exists) return jsonError("Usuario no encontrado", 404);

    const data = snap.data()!;
    const authorization = await resolveUserAuthorization(id, data as User);

    return jsonOk({
      uid: id,
      assignedRoleIds: authorization.assignedRoleIds,
      directPermissions: authorization.directPermissions,
      permissions: [...authorization.permissions].toSorted(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);
    const operator = requirePermissionUser(
      await getRequestUser(request),
      "users.assign_roles",
    );

    const { id } = await params;
    if (id === operator.uid && !isSuperadmin(operator)) {
      return jsonError("No puedes modificar tus propios roles", 403);
    }

    const parsed = updateSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Datos de autorización inválidos", 400);

    const userSnap = await getAdminDb().collection("users").doc(id).get();
    if (!userSnap.exists) return jsonError("Usuario no encontrado", 404);

    const { assignedRoleIds } = parsed.data;
    const directPermissions = (parsed.data.directPermissions ?? []).filter(
      (p): p is Permission => isValidPermission(p),
    );

    const rolePermissions = await resolveRolePermissions(assignedRoleIds);
    const targetPermissions = [...new Set([...rolePermissions, ...directPermissions])];

    if (!canGrantPermissions(operator, targetPermissions)) {
      return jsonError("No puedes asignar permisos que tú no tienes", 403);
    }

    const rolePermissionSets = await Promise.all(
      assignedRoleIds.map(async (roleId) => ({
        roleId,
        perms: await resolveRolePermissions([roleId]),
      })),
    );
    for (const { roleId, perms } of rolePermissionSets) {
      if (!canAssignRolePermissions(operator, perms)) {
        return jsonError(`No puedes asignar el rol "${roleId}"`, 403);
      }
    }

    const { permissionVersion } = await updateUserAuthorization(id, {
      assignedRoleIds,
      directPermissions,
    });

    const [authorization] = await Promise.all([
      resolveUserAuthorization(id),
      writeAdminAudit({
        action: "user_authorization_update",
        adminId: operator.uid,
        targetId: id,
        details: { assignedRoleIds, directPermissions, permissionVersion },
      }),
    ]);

    return jsonOk({
      uid: id,
      assignedRoleIds: authorization.assignedRoleIds,
      directPermissions: authorization.directPermissions,
      permissions: [...authorization.permissions].toSorted(),
      permissionVersion,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  return PATCH(request, ctx);
}
