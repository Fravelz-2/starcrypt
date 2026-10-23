import { PRIVILEGED_PERMISSIONS } from "@/lib/auth/permission-catalog";
import type { Permission, UserAuthorization } from "@/types/permissions";

export function hasPermission(
  auth: Pick<UserAuthorization, "permissions" | "banned"> | null | undefined,
  permission: Permission,
): boolean {
  if (!auth || auth.banned) return false;
  return auth.permissions.has(permission);
}

export function requirePermission<
  T extends Pick<UserAuthorization, "permissions" | "banned">,
>(auth: T | null | undefined, permission: Permission): T {
  if (!auth) throw new Error("UNAUTHORIZED");
  if (auth.banned) throw new Error("FORBIDDEN");
  if (!auth.permissions.has(permission)) throw new Error("FORBIDDEN");
  return auth;
}

export function isSuperadmin(auth: UserAuthorization | null | undefined): boolean {
  return (
    hasPermission(auth, "roles.manage") && hasPermission(auth, "users.assign_roles")
  );
}

/** Operator cannot grant permissions they don't have (except superadmin). */
export function canGrantPermissions(
  operator: UserAuthorization,
  targetPermissions: Permission[],
): boolean {
  if (isSuperadmin(operator)) return true;
  return targetPermissions.every((p) => operator.permissions.has(p));
}

/** Operator cannot assign roles containing privileged permissions they lack. */
export function canAssignRolePermissions(
  operator: UserAuthorization,
  rolePermissions: Permission[],
): boolean {
  if (isSuperadmin(operator)) return true;
  const privileged = rolePermissions.filter((p) => PRIVILEGED_PERMISSIONS.has(p));
  return privileged.every((p) => operator.permissions.has(p));
}

export function permissionsToArray(auth: UserAuthorization): Permission[] {
  return [...auth.permissions].toSorted();
}
