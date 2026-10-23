import "server-only";

import {
  getSystemRolePermissions,
  legacyRolesToAssignedRoleIds,
} from "@/lib/auth/permission-catalog";
import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin";
import type {
  Permission,
  RoleDefinition,
  UserAuthorization,
} from "@/types/permissions";
import type { User } from "@/types/user";

type CacheEntry = {
  authorization: UserAuthorization;
  expiresAt: number;
};

const CACHE_TTL_MS = 60_000;
const permissionCache = new Map<string, CacheEntry>();

type UserAuthDoc = Pick<
  User,
  | "email"
  | "sellerId"
  | "banned"
  | "assignedRoleIds"
  | "directPermissions"
  | "permissionVersion"
  | "roles"
>;

function readAssignedRoleIds(data: UserAuthDoc): string[] {
  if (data.assignedRoleIds?.length) return data.assignedRoleIds;
  if (data.roles?.length) return legacyRolesToAssignedRoleIds(data.roles);
  return ["buyer"];
}

function readDirectPermissions(data: UserAuthDoc): Permission[] {
  return (data.directPermissions ?? []) as Permission[];
}

async function loadCustomRole(roleId: string): Promise<RoleDefinition | null> {
  if (!isAdminConfigured()) return null;
  const snap = await getAdminDb().collection("roles").doc(roleId).get();
  if (!snap.exists) return null;
  const data = snap.data() as RoleDefinition;
  return { ...data, id: snap.id };
}

async function resolvePermissionsFromRoles(
  roleIds: string[],
): Promise<Set<Permission>> {
  const permissions = new Set<Permission>();
  const customRoleIds: string[] = [];

  for (const roleId of roleIds) {
    const systemPerms = getSystemRolePermissions(roleId);
    if (systemPerms) {
      for (const perm of systemPerms) permissions.add(perm);
      continue;
    }
    customRoleIds.push(roleId);
  }

  const customRoles = await Promise.all(customRoleIds.map(loadCustomRole));
  const customById = new Map(
    customRoles
      .filter((role): role is RoleDefinition => role !== null)
      .map((role) => [role.id, role]),
  );

  for (const roleId of customRoleIds) {
    const customRole = customById.get(roleId);
    if (customRole) {
      for (const perm of customRole.permissions) permissions.add(perm);
    }
  }

  return permissions;
}

export async function resolveUserAuthorization(
  uid: string,
  userData?: UserAuthDoc | null,
): Promise<UserAuthorization> {
  let data = userData;

  if (!data) {
    if (!isAdminConfigured()) {
      return {
        uid,
        banned: false,
        assignedRoleIds: [],
        directPermissions: [],
        permissions: new Set(),
        permissionVersion: 0,
      };
    }
    const snap = await getAdminDb().collection("users").doc(uid).get();
    data = snap.exists ? (snap.data() as UserAuthDoc) : null;
  }

  if (!data) {
    return {
      uid,
      banned: false,
      assignedRoleIds: [],
      directPermissions: [],
      permissions: new Set(),
      permissionVersion: 0,
    };
  }

  const assignedRoleIds = readAssignedRoleIds(data);
  const directPermissions = readDirectPermissions(data);
  const permissionVersion = data.permissionVersion ?? 1;
  const banned = data.banned === true;

  const cacheKey = `${uid}:${permissionVersion}`;
  const cached = permissionCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.authorization;
  }

  const permissions = banned
    ? new Set<Permission>()
    : await resolvePermissionsFromRoles(assignedRoleIds);

  if (!banned) {
    for (const perm of directPermissions) permissions.add(perm);
  }

  const authorization: UserAuthorization = {
    uid,
    email: data.email,
    sellerId: data.sellerId,
    banned,
    assignedRoleIds,
    directPermissions,
    permissions,
    permissionVersion,
  };

  permissionCache.set(cacheKey, {
    authorization,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return authorization;
}

export function invalidatePermissionCache(uid?: string): void {
  if (!uid) {
    permissionCache.clear();
    return;
  }
  for (const key of permissionCache.keys()) {
    if (key.startsWith(`${uid}:`)) permissionCache.delete(key);
  }
}
