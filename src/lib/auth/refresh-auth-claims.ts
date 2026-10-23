import { syncSessionCookie } from "@/lib/auth/session-cookie";
import { getCurrentFirebaseUser } from "@/lib/firebase/auth";
import type { Permission } from "@/types/permissions";

type PermissionsPayload = {
  permissions: Permission[];
  assignedRoleIds: string[];
  directPermissions: Permission[];
  banned?: boolean;
  permissionVersion?: number;
};

/** Refresh JWT + session cookie when server permissionVersion differs from token claim. */
async function ensureAuthClaimsFresh(
  serverPermissionVersion: number,
): Promise<boolean> {
  const user = await getCurrentFirebaseUser();
  if (!user) return false;

  const tokenResult = await user.getIdTokenResult();
  const claimVersion =
    typeof tokenResult.claims.permVersion === "number"
      ? tokenResult.claims.permVersion
      : 0;

  if (claimVersion === serverPermissionVersion) return false;

  const token = await user.getIdToken(true);
  await syncSessionCookie(token);
  return true;
}

async function fetchPermissionsPayload(): Promise<PermissionsPayload | null> {
  const res = await fetch("/api/users/me/permissions", { credentials: "include" });
  if (!res.ok) return null;
  return (await res.json()) as PermissionsPayload;
}

export async function fetchPermissionsWithFreshClaims(): Promise<{
  permissions: Permission[];
  assignedRoleIds: string[];
  directPermissions: Permission[];
  banned: boolean;
  permissionVersion: number;
} | null> {
  const data = await fetchPermissionsPayload();
  if (!data) return null;

  const permissionVersion = data.permissionVersion ?? 0;
  const refreshed = await ensureAuthClaimsFresh(permissionVersion);
  const finalData = refreshed ? await fetchPermissionsPayload() : data;
  if (!finalData) return null;

  return {
    permissions: finalData.permissions,
    assignedRoleIds: finalData.assignedRoleIds,
    directPermissions: finalData.directPermissions,
    banned: finalData.banned === true,
    permissionVersion: finalData.permissionVersion ?? permissionVersion,
  };
}
