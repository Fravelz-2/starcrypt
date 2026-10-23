import type { Permission } from "@/types/permissions";

export type AdminNavItem = {
  href: string;
  label: string;
  permissions: Permission[];
};

export type AdminNavGroup = {
  id: string;
  label: string;
  items: AdminNavItem[];
};

export const adminNavGroups: AdminNavGroup[] = [
  {
    id: "operations",
    label: "Operaciones",
    items: [
      {
        href: "/admin/listings",
        label: "Listings",
        permissions: ["listings.moderate"],
      },
      { href: "/admin/orders", label: "Órdenes", permissions: ["orders.view.any"] },
      { href: "/admin/payouts", label: "Retiros", permissions: ["payouts.view.any"] },
      { href: "/admin/disputes", label: "Disputas", permissions: ["escrows.view.any"] },
      { href: "/admin/reports", label: "Denuncias", permissions: ["reports.view"] },
    ],
  },
  {
    id: "access",
    label: "Acceso",
    items: [
      {
        href: "/admin/sellers",
        label: "Vendedores",
        permissions: ["sellers.view.any"],
      },
      {
        href: "/admin/users",
        label: "Usuarios",
        permissions: ["users.view", "users.assign_roles"],
      },
      { href: "/admin/roles", label: "Roles", permissions: ["roles.manage"] },
    ],
  },
];

export function filterAdminNavGroups(
  groups: AdminNavGroup[],
  hasPermission: (permission: Permission) => boolean,
): AdminNavGroup[] {
  const visible: AdminNavGroup[] = [];
  for (const group of groups) {
    const items = group.items.filter((item) =>
      item.permissions.some((permission) => hasPermission(permission)),
    );
    if (items.length > 0) {
      visible.push({ ...group, items });
    }
  }
  return visible;
}

export function isAdminNavActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isAdminNavGroupActive(pathname: string, group: AdminNavGroup): boolean {
  return group.items.some((item) => isAdminNavActive(pathname, item.href));
}
