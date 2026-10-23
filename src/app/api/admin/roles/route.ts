import { z } from "zod";
import type { NextRequest } from "next/server";

import { writeAdminAudit } from "@/lib/admin/audit";
import { handleApiError, jsonError, jsonOk } from "@/lib/api/response";
import {
  getAllSystemRoles,
  permissionsForCustomRole,
} from "@/lib/auth/permission-catalog";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { getRequestUser, requirePermissionUser } from "@/lib/firebase/server-auth";
import type { RoleDefinition } from "@/types/permissions";

const createRoleSchema = z.object({
  id: z
    .string()
    .min(2)
    .max(48)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().min(2).max(80),
  description: z.string().max(280).optional(),
  permissions: z.array(z.string()).min(1),
});

export async function GET(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);
    requirePermissionUser(await getRequestUser(request), "roles.manage");

    const customSnap = await getAdminDb().collection("roles").get();
    const customRoles = customSnap.docs.map((doc) => ({
      ...(doc.data() as RoleDefinition),
      id: doc.id,
    }));

    return jsonOk({ roles: [...getAllSystemRoles(), ...customRoles] });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isAdminConfigured()) return jsonError("Backend no configurado", 503);
    const operator = requirePermissionUser(
      await getRequestUser(request),
      "roles.manage",
    );

    const parsed = createRoleSchema.safeParse(await request.json());
    if (!parsed.success) return jsonError("Datos de rol inválidos", 400);

    const { id, name, description, permissions } = parsed.data;
    const validPermissions = permissionsForCustomRole(permissions);
    if (!validPermissions.length) {
      return jsonError("Debes seleccionar al menos un permiso válido", 400);
    }

    const ref = getAdminDb().collection("roles").doc(id);
    if ((await ref.get()).exists) return jsonError("Ya existe un rol con ese id", 409);

    const now = new Date().toISOString();
    const role: RoleDefinition = {
      id,
      name,
      description,
      permissions: validPermissions,
      isSystem: false,
      createdAt: now,
      updatedAt: now,
      createdBy: operator.uid,
    };

    await ref.set(role);
    await writeAdminAudit({
      action: "role_create",
      adminId: operator.uid,
      targetId: id,
      details: { name, permissions: validPermissions },
    });

    return jsonOk({ role }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
