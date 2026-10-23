import "server-only";

import { assignedRoleIdsToLegacyRoles } from "@/lib/auth/permission-catalog";
import { invalidatePermissionCache } from "@/lib/auth/resolve-permissions";
import { getAdminAuth, getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import type { Permission } from "@/types/permissions";

export type UserAuthorizationUpdate = {
  assignedRoleIds: string[];
  directPermissions?: Permission[];
};

export async function syncUserAuthorizationClaims(
  uid: string,
  assignedRoleIds: string[],
  permissionVersion: number,
): Promise<void> {
  if (!isAdminConfigured()) return;

  const staffRoleIds = assignedRoleIds.filter(
    (id) => id !== "buyer" && id !== "seller",
  );

  await (
    await getAdminAuth()
  ).setCustomUserClaims(uid, {
    roleIds: staffRoleIds,
    permVersion: permissionVersion,
    admin: staffRoleIds.includes("superadmin"),
  });
}

export async function updateUserAuthorization(
  uid: string,
  update: UserAuthorizationUpdate,
): Promise<{ permissionVersion: number }> {
  if (!isAdminConfigured()) throw new Error("Backend no configurado");

  const userRef = getAdminDb().collection("users").doc(uid);
  const snap = await userRef.get();
  if (!snap.exists) throw new Error("NOT_FOUND");

  const currentVersion = (snap.data()?.permissionVersion as number | undefined) ?? 0;
  const permissionVersion = currentVersion + 1;
  const directPermissions = update.directPermissions ?? [];

  await userRef.update({
    assignedRoleIds: update.assignedRoleIds,
    directPermissions,
    permissionVersion,
    roles: assignedRoleIdsToLegacyRoles(update.assignedRoleIds),
  });

  await syncUserAuthorizationClaims(uid, update.assignedRoleIds, permissionVersion);
  invalidatePermissionCache(uid);

  return { permissionVersion };
}

export async function updateSelfServiceAccountRoles(
  uid: string,
  accountRoleIds: ("buyer" | "seller")[],
): Promise<void> {
  if (!isAdminConfigured()) throw new Error("Backend no configurado");

  const userRef = getAdminDb().collection("users").doc(uid);
  const snap = await userRef.get();
  if (!snap.exists) throw new Error("NOT_FOUND");

  const existing = (snap.data()?.assignedRoleIds as string[] | undefined) ?? [];
  const staffRoles = existing.filter((id) => id !== "buyer" && id !== "seller");
  const assignedRoleIds = [...new Set([...accountRoleIds, ...staffRoles])];
  const currentVersion = (snap.data()?.permissionVersion as number | undefined) ?? 0;
  const permissionVersion = currentVersion + 1;

  await userRef.update({
    assignedRoleIds,
    permissionVersion,
    roles: assignedRoleIdsToLegacyRoles(assignedRoleIds),
  });

  await syncUserAuthorizationClaims(uid, assignedRoleIds, permissionVersion);
  invalidatePermissionCache(uid);
}
