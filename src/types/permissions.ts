export type Permission =
  | "marketplace.buy"
  | "marketplace.sell"
  | "listings.create"
  | "listings.edit.own"
  | "listings.edit.any"
  | "listings.moderate"
  | "listings.delete.own"
  | "listings.delete.any"
  | "orders.view.own"
  | "orders.view.any"
  | "orders.update.status"
  | "escrows.view.own"
  | "escrows.view.any"
  | "escrows.resolve"
  | "payouts.request"
  | "payouts.view.any"
  | "payouts.approve"
  | "sellers.verify"
  | "sellers.view.any"
  | "users.view"
  | "users.manage"
  | "users.assign_roles"
  | "roles.manage"
  | "admin.access"
  | "admin.audit.view"
  | "metrics.view"
  | "reports.view"
  | "reports.resolve"
  | "categories.manage";

export type SystemRoleId =
  "buyer" | "seller" | "moderator" | "support" | "finance" | "superadmin";

export type RoleDefinition = {
  id: string;
  name: string;
  description?: string;
  permissions: Permission[];
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
};

export type UserAuthorization = {
  uid: string;
  email?: string;
  sellerId?: string;
  banned: boolean;
  assignedRoleIds: string[];
  directPermissions: Permission[];
  permissions: Set<Permission>;
  permissionVersion: number;
};

export type JwtAuthClaims = {
  roleIds?: string[];
  permVersion?: number;
  /** @deprecated legacy claim — mapped to superadmin during migration */
  admin?: boolean;
};
