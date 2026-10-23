import { z } from "zod";
import type { NextRequest } from "next/server";

import { writeAdminAudit } from "@/lib/admin/audit";
import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import {
  getSystemRoleDefinition,
  isSystemRoleId,
  permissionsForCustomRole,
} from "@/lib/auth/permission-catalog";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import type { RoleDefinition } from "@/types/permissions";

const updateRoleSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  description: z.string().max(280).optional(),
  permissions: z.array(z.string()).min(1).optional(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);
    requirePermissionUser(await getRequestUser(_request), "roles.manage");

    const { id } = await params;
    if (isSystemRoleId(id)) {
      return jsonOk({ role: getSystemRoleDefinition(id) });
    }

    const snap = await getAdminDb().collection("roles").doc(id).get();
    if (!snap.exists) return jsonError("Rol no encontrado", 404);
    return jsonOk({ role: { ...(snap.data() as RoleDefinition), id: snap.id } });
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
      "roles.manage",
    );

    const { id } = await params;
    if (isSystemRoleId(id))
      return jsonError("Los roles de sistema no se pueden editar", 403);

    const parsed = updateRoleSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Datos de rol inválidos", 400);

    const ref = getAdminDb().collection("roles").doc(id);
    const snap = await ref.get();
    if (!snap.exists) return jsonError("Rol no encontrado", 404);

    const updates: Partial<RoleDefinition> = {
      updatedAt: new Date().toISOString(),
    };
    if (parsed.data.name) updates.name = parsed.data.name;
    if (parsed.data.description !== undefined)
      updates.description = parsed.data.description;
    if (parsed.data.permissions) {
      const validPermissions = permissionsForCustomRole(parsed.data.permissions);
      if (!validPermissions.length) {
        return jsonError("Debes seleccionar al menos un permiso válido", 400);
      }
      updates.permissions = validPermissions;
    }

    await ref.update(updates);
    await writeAdminAudit({
      action: "role_update",
      adminId: operator.uid,
      targetId: id,
      details: updates,
    });

    const updated = (await ref.get()).data() as RoleDefinition;
    return jsonOk({ role: { ...updated, id } });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);
    const operator = requirePermissionUser(
      await getRequestUser(request),
      "roles.manage",
    );

    const { id } = await params;
    if (isSystemRoleId(id))
      return jsonError("Los roles de sistema no se pueden eliminar", 403);

    const ref = getAdminDb().collection("roles").doc(id);
    if (!(await ref.get()).exists) return jsonError("Rol no encontrado", 404);

    const usersWithRole = await getAdminDb()
      .collection("users")
      .where("assignedRoleIds", "array-contains", id)
      .limit(1)
      .get();
    if (!usersWithRole.empty) {
      return jsonError("No se puede eliminar un rol asignado a usuarios", 409);
    }

    await ref.delete();
    await writeAdminAudit({
      action: "role_delete",
      adminId: operator.uid,
      targetId: id,
    });

    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
