import { cookies } from "next/headers";
import { NextRequest } from "next/server";

import { requirePermission } from "@/lib/auth/authorize";
import { resolveUserAuthorization } from "@/lib/auth/resolve-permissions";
import { isAdminConfigured } from "@/lib/firebase/admin-db";
import { getAdminAuth } from "@/lib/firebase/admin-auth";
import type { JwtAuthClaims, Permission, UserAuthorization } from "@/types/permissions";

export const SESSION_COOKIE = "__session";

export type VerifiedUser = UserAuthorization & {
  /** @deprecated Use hasPermission(auth, "admin.access") */
  admin: boolean;
};

function staffRoleIdsFromClaims(claims: JwtAuthClaims): string[] {
  if (claims.roleIds?.length) return claims.roleIds;
  if (claims.admin === true) return ["superadmin"];
  return [];
}

function isStaffFromClaims(claims: JwtAuthClaims): boolean {
  const roleIds = staffRoleIdsFromClaims(claims);
  return roleIds.some(
    (id) =>
      id === "moderator" || id === "support" || id === "finance" || id === "superadmin",
  );
}

async function buildVerifiedUser(
  uid: string,
  email?: string,
  claims?: JwtAuthClaims,
): Promise<VerifiedUser | null> {
  const authorization = await resolveUserAuthorization(uid);
  if (!authorization.uid) return null;

  return {
    ...authorization,
    email: email ?? authorization.email,
    admin:
      isStaffFromClaims(claims ?? {}) || authorization.permissions.has("admin.access"),
  };
}

export async function verifyIdToken(idToken: string): Promise<VerifiedUser | null> {
  if (!isAdminConfigured()) return null;
  try {
    const decoded = await (await getAdminAuth()).verifyIdToken(idToken);
    const claims = decoded as JwtAuthClaims & { uid: string; email?: string };
    return buildVerifiedUser(decoded.uid, decoded.email, claims);
  } catch {
    return null;
  }
}

export async function verifySessionCookie(
  sessionCookie: string,
): Promise<VerifiedUser | null> {
  if (!isAdminConfigured()) return null;
  try {
    const decoded = await (
      await getAdminAuth()
    ).verifySessionCookie(sessionCookie, true);
    const claims = decoded as JwtAuthClaims & { uid: string; email?: string };
    return buildVerifiedUser(decoded.uid, decoded.email, claims);
  } catch {
    return null;
  }
}

async function verifyCookieValue(cookieValue: string): Promise<VerifiedUser | null> {
  const fromSession = await verifySessionCookie(cookieValue);
  if (fromSession) return fromSession;
  return verifyIdToken(cookieValue);
}

export async function getSessionUser(): Promise<VerifiedUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyCookieValue(token);
}

export async function getRequestUser(
  request: NextRequest,
): Promise<VerifiedUser | null> {
  const header = request.headers.get("authorization");
  if (header?.startsWith("Bearer ")) {
    return verifyIdToken(header.slice(7));
  }
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyCookieValue(token);
}

export function requireUser(user: VerifiedUser | null): VerifiedUser {
  if (!user) throw new Error("UNAUTHORIZED");
  if (user.banned) throw new Error("FORBIDDEN");
  return user;
}

export function requirePermissionUser(
  user: VerifiedUser | null,
  permission: Permission,
): VerifiedUser {
  return requirePermission(requireUser(user), permission);
}
