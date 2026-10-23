import { getIdToken } from "@/lib/firebase/auth";
import type { Listing } from "@/types/marketplace";
import type { Permission, RoleDefinition } from "@/types/permissions";

async function adminFetch<T>(
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const token = await getIdToken();
  const res = await fetch(path, {
    method: options.method ?? (options.body ? "POST" : "GET"),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    credentials: "include",
  });

  const payload = (await res.json().catch(() => null)) as { error?: string } | T | null;
  if (!res.ok) {
    throw new Error(
      payload && typeof payload === "object" && "error" in payload
        ? String(payload.error)
        : "Error en operación admin",
    );
  }
  return payload as T;
}

export async function setAdminListingStatus(
  listingId: string,
  status: Listing["status"],
) {
  await adminFetch(`/api/admin/listings/${listingId}/status`, { body: { status } });
}

export async function setAdminListingFeatured(listingId: string, featured: boolean) {
  await adminFetch(`/api/admin/listings/${listingId}/featured`, {
    method: "PATCH",
    body: { featured },
  });
}

export async function setAdminEscrowStatus(escrowId: string, status: string) {
  await adminFetch(`/api/admin/escrows/${escrowId}/status`, { body: { status } });
}

export async function resolveAdminDispute(
  disputeId: string,
  input: {
    resolution: "refund_buyer" | "release_seller" | "partial_refund";
    resolutionAmount?: number;
    staffNote?: string;
  },
) {
  return adminFetch<{ dispute: unknown }>(`/api/admin/disputes/${disputeId}/resolve`, {
    body: input,
  });
}

export async function reviewAdminPayout(
  payoutId: string,
  action: "approve" | "reject",
) {
  await adminFetch(`/api/admin/payouts/${payoutId}`, { body: { action } });
}

export async function resolveContentReport(
  reportId: string,
  status: "resolved" | "dismissed",
) {
  await adminFetch(`/api/admin/reports/${reportId}/status`, { body: { status } });
}

export async function resolveDataDeletionRequest(
  requestId: string,
  status: "completed" | "dismissed",
) {
  await adminFetch(`/api/admin/data-deletion-requests/${requestId}/status`, {
    body: { status },
  });
}

/** @deprecated Use updateUserAuthorization */
export async function setAdminUserClaim(userId: string, makeAdmin: boolean) {
  await adminFetch(`/api/admin/users/${userId}/admin`, { body: { admin: makeAdmin } });
}

export async function setSellerVerified(sellerId: string, verified: boolean) {
  await adminFetch(`/api/admin/sellers/${sellerId}/verified`, {
    method: "PATCH",
    body: { verified },
  });
}

export async function fetchAdminRoles(): Promise<RoleDefinition[]> {
  const data = await adminFetch<{ roles: RoleDefinition[] }>("/api/admin/roles");
  return data.roles;
}

export async function createAdminRole(payload: {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[];
}) {
  return adminFetch<{ role: RoleDefinition }>("/api/admin/roles", {
    method: "POST",
    body: payload,
  });
}

export async function updateAdminRole(
  roleId: string,
  payload: { name?: string; description?: string; permissions?: Permission[] },
) {
  return adminFetch<{ role: RoleDefinition }>(`/api/admin/roles/${roleId}`, {
    method: "PATCH",
    body: payload,
  });
}

export async function deleteAdminRole(roleId: string) {
  await adminFetch(`/api/admin/roles/${roleId}`, { method: "DELETE" });
}

export async function fetchUserAuthorization(userId: string) {
  return adminFetch<{
    assignedRoleIds: string[];
    directPermissions: Permission[];
    permissions: Permission[];
  }>(`/api/admin/users/${userId}/authorization`);
}

export async function updateUserAuthorization(
  userId: string,
  payload: { assignedRoleIds: string[]; directPermissions?: Permission[] },
) {
  return adminFetch(`/api/admin/users/${userId}/authorization`, {
    method: "PATCH",
    body: payload,
  });
}
