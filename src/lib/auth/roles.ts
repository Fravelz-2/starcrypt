import type { Permission } from "@/types/permissions";
import type { User } from "@/types/user";

export type SignupRolePreference = "buyer" | "seller" | "both";

export type AccountRole = "buyer" | "seller";

export function signupPreferenceToRoles(
  preference: SignupRolePreference,
): AccountRole[] {
  switch (preference) {
    case "buyer":
      return ["buyer"];
    case "seller":
      return ["seller"];
    case "both":
      return ["buyer", "seller"];
  }
}

export function normalizeAccountRoles(roles: string[]): AccountRole[] {
  const account = new Set<AccountRole>();
  if (roles.includes("buyer") || roles.includes("both")) account.add("buyer");
  if (roles.includes("seller") || roles.includes("both")) account.add("seller");
  return [...account];
}

export function accountRolesToAssignedRoleIds(accountRoles: AccountRole[]): string[] {
  return [...accountRoles];
}

export function mergeAccountRoles(
  accountRoles: AccountRole[],
  existingAssignedRoleIds: string[] = [],
): string[] {
  const staffRoles = existingAssignedRoleIds.filter(
    (id) => id !== "buyer" && id !== "seller",
  );
  return [...new Set([...accountRoles, ...staffRoles])];
}

function hasAssignedRole(user: User | null, roleId: string): boolean {
  if (!user) return false;
  if (user.assignedRoleIds?.includes(roleId)) return true;
  if (roleId === "buyer") {
    return user.roles.includes("buyer") || user.roles.includes("both");
  }
  if (roleId === "seller") {
    return user.roles.includes("seller") || user.roles.includes("both");
  }
  if (roleId === "superadmin") return user.roles.includes("admin");
  return user.roles.includes(roleId as User["roles"][number]);
}

export function canBuy(user: User | null, permissions?: Set<Permission>): boolean {
  if (permissions?.has("marketplace.buy")) return true;
  return hasAssignedRole(user, "buyer");
}

export function canSell(user: User | null, permissions?: Set<Permission>): boolean {
  if (permissions?.has("marketplace.sell")) return true;
  return hasAssignedRole(user, "seller");
}

export function accountRolesLabel(roles: AccountRole[]): string {
  if (roles.includes("buyer") && roles.includes("seller"))
    return "Comprador y vendedor";
  if (roles.includes("seller")) return "Solo vendedor";
  return "Solo comprador";
}
