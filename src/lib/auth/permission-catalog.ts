import type { Permission, RoleDefinition, SystemRoleId } from "@/types/permissions";

export type PermissionMeta = {
  id: Permission;
  label: string;
  description: string;
  group: string;
  /** Only assignable by superadmin / not in custom roles by default */
  systemOnly?: boolean;
};

export const PERMISSION_CATALOG: PermissionMeta[] = [
  {
    id: "marketplace.buy",
    label: "Comprar",
    description: "Acceder a checkout y realizar compras",
    group: "Marketplace",
  },
  {
    id: "marketplace.sell",
    label: "Vender",
    description: "Acceder al panel de vendedor",
    group: "Marketplace",
  },
  {
    id: "listings.create",
    label: "Crear listings",
    description: "Publicar nuevos anuncios",
    group: "Listings",
  },
  {
    id: "listings.edit.own",
    label: "Editar listings propios",
    description: "Modificar anuncios del vendedor",
    group: "Listings",
  },
  {
    id: "listings.edit.any",
    label: "Editar cualquier listing",
    description: "Modificar anuncios de cualquier vendedor",
    group: "Listings",
    systemOnly: true,
  },
  {
    id: "listings.moderate",
    label: "Moderar listings",
    description: "Aprobar, rechazar o suspender anuncios",
    group: "Listings",
  },
  {
    id: "listings.delete.own",
    label: "Eliminar listings propios",
    description: "Eliminar anuncios propios",
    group: "Listings",
  },
  {
    id: "listings.delete.any",
    label: "Eliminar cualquier listing",
    description: "Eliminar anuncios de cualquier vendedor",
    group: "Listings",
    systemOnly: true,
  },
  {
    id: "orders.view.own",
    label: "Ver pedidos propios",
    description: "Ver pedidos como comprador o vendedor",
    group: "Órdenes",
  },
  {
    id: "orders.view.any",
    label: "Ver todos los pedidos",
    description: "Ver pedidos de cualquier usuario",
    group: "Órdenes",
  },
  {
    id: "orders.update.status",
    label: "Actualizar estado de pedidos",
    description: "Cambiar el estado de pedidos",
    group: "Órdenes",
  },
  {
    id: "escrows.view.own",
    label: "Ver escrow propio",
    description: "Ver disputas donde participa el usuario",
    group: "Escrow",
  },
  {
    id: "escrows.view.any",
    label: "Ver todos los escrows",
    description: "Ver disputas de cualquier usuario",
    group: "Escrow",
  },
  {
    id: "escrows.resolve",
    label: "Resolver disputas",
    description: "Resolver o cerrar disputas de escrow",
    group: "Escrow",
  },
  {
    id: "payouts.request",
    label: "Solicitar retiros",
    description: "Solicitar retiro de fondos como vendedor",
    group: "Retiros",
  },
  {
    id: "payouts.view.any",
    label: "Ver retiros",
    description: "Ver solicitudes de retiro de vendedores",
    group: "Retiros",
  },
  {
    id: "payouts.approve",
    label: "Aprobar retiros",
    description: "Aprobar o rechazar retiros",
    group: "Retiros",
  },
  {
    id: "sellers.verify",
    label: "Verificar vendedores",
    description: "Marcar vendedores como verificados",
    group: "Vendedores",
  },
  {
    id: "sellers.view.any",
    label: "Ver vendedores (admin)",
    description: "Ver listado admin de vendedores",
    group: "Vendedores",
  },
  {
    id: "users.view",
    label: "Ver usuarios",
    description: "Ver listado de usuarios en admin",
    group: "Usuarios",
  },
  {
    id: "users.manage",
    label: "Gestionar usuarios",
    description: "Banear, editar perfiles de usuarios",
    group: "Usuarios",
    systemOnly: true,
  },
  {
    id: "users.assign_roles",
    label: "Asignar roles",
    description: "Asignar roles y permisos a usuarios",
    group: "Usuarios",
    systemOnly: true,
  },
  {
    id: "roles.manage",
    label: "Gestionar roles",
    description: "Crear, editar y eliminar roles personalizados",
    group: "Roles",
    systemOnly: true,
  },
  {
    id: "admin.access",
    label: "Acceso al panel admin",
    description: "Entrar al área de administración",
    group: "Admin",
  },
  {
    id: "admin.audit.view",
    label: "Ver auditoría",
    description: "Ver registro de acciones administrativas",
    group: "Admin",
    systemOnly: true,
  },
  {
    id: "metrics.view",
    label: "Ver métricas",
    description: "Ver dashboard y métricas de la plataforma",
    group: "Plataforma",
  },
  {
    id: "reports.view",
    label: "Ver denuncias",
    description: "Ver reportes de contenido",
    group: "Plataforma",
  },
  {
    id: "reports.resolve",
    label: "Resolver denuncias",
    description: "Gestionar y cerrar reportes",
    group: "Plataforma",
  },
  {
    id: "categories.manage",
    label: "Gestionar categorías",
    description: "Crear y editar categorías del marketplace",
    group: "Plataforma",
    systemOnly: true,
  },
];

export const ALL_PERMISSIONS: Permission[] = PERMISSION_CATALOG.map((p) => p.id);

const SYSTEM_ONLY_PERMISSIONS = new Set<Permission>(
  PERMISSION_CATALOG.flatMap((permission) =>
    permission.systemOnly ? [permission.id] : [],
  ),
);

export const PRIVILEGED_PERMISSIONS = new Set<Permission>([
  "roles.manage",
  "users.assign_roles",
  "users.manage",
  "categories.manage",
  "admin.audit.view",
  "listings.edit.any",
  "listings.delete.any",
]);

const SYSTEM_ROLE_PERMISSIONS: Record<SystemRoleId, Permission[]> = {
  buyer: ["marketplace.buy", "orders.view.own", "escrows.view.own"],
  seller: [
    "marketplace.sell",
    "listings.create",
    "listings.edit.own",
    "listings.delete.own",
    "orders.view.own",
    "escrows.view.own",
    "payouts.request",
  ],
  moderator: ["admin.access", "listings.moderate", "reports.view", "reports.resolve"],
  support: [
    "admin.access",
    "orders.view.any",
    "escrows.view.any",
    "escrows.resolve",
    "users.view",
    "sellers.view.any",
  ],
  finance: ["admin.access", "payouts.view.any", "payouts.approve"],
  superadmin: ALL_PERMISSIONS,
};

const SYSTEM_ROLE_META: Record<
  SystemRoleId,
  Pick<RoleDefinition, "name" | "description">
> = {
  buyer: { name: "Comprador", description: "Puede comprar en el marketplace" },
  seller: { name: "Vendedor", description: "Puede vender y publicar listings" },
  moderator: {
    name: "Moderador",
    description: "Modera listings y denuncias",
  },
  support: {
    name: "Soporte",
    description: "Atiende pedidos y consultas de usuarios",
  },
  finance: {
    name: "Finanzas",
    description: "Gestiona retiros de vendedores",
  },
  superadmin: {
    name: "Superadmin",
    description: "Acceso total a la plataforma",
  },
};

const EPOCH = "1970-01-01T00:00:00.000Z";

export function getSystemRoleDefinition(roleId: SystemRoleId): RoleDefinition {
  const meta = SYSTEM_ROLE_META[roleId];
  return {
    id: roleId,
    name: meta.name,
    description: meta.description,
    permissions: [...SYSTEM_ROLE_PERMISSIONS[roleId]],
    isSystem: true,
    createdAt: EPOCH,
    updatedAt: EPOCH,
  };
}

export function isSystemRoleId(roleId: string): roleId is SystemRoleId {
  return roleId in SYSTEM_ROLE_META;
}

export function getSystemRolePermissions(roleId: string): Permission[] | null {
  if (!isSystemRoleId(roleId)) return null;
  return [...SYSTEM_ROLE_PERMISSIONS[roleId]];
}

export function getAllSystemRoles(): RoleDefinition[] {
  return (Object.keys(SYSTEM_ROLE_META) as SystemRoleId[]).map(getSystemRoleDefinition);
}

export function isValidPermission(value: string): value is Permission {
  return ALL_PERMISSIONS.includes(value as Permission);
}

export function permissionsForCustomRole(permissions: string[]): Permission[] {
  return permissions.filter(
    (p): p is Permission =>
      isValidPermission(p) && !SYSTEM_ONLY_PERMISSIONS.has(p as Permission),
  );
}

export function permissionsByGroup(): Record<string, PermissionMeta[]> {
  return PERMISSION_CATALOG.reduce<Record<string, PermissionMeta[]>>((acc, meta) => {
    if (!acc[meta.group]) acc[meta.group] = [];
    acc[meta.group].push(meta);
    return acc;
  }, {});
}

/** Map legacy UserRole[] to assignedRoleIds during transition */
export function legacyRolesToAssignedRoleIds(roles: string[]): string[] {
  const assigned = new Set<string>();
  for (const role of roles) {
    if (role === "admin") {
      assigned.add("superadmin");
    } else if (role === "both") {
      assigned.add("buyer");
      assigned.add("seller");
    } else if (isSystemRoleId(role) || role === "buyer" || role === "seller") {
      assigned.add(role);
    }
  }
  return [...assigned];
}

export function assignedRoleIdsToLegacyRoles(assignedRoleIds: string[]): string[] {
  const legacy = new Set<string>();
  for (const roleId of assignedRoleIds) {
    if (roleId === "superadmin") legacy.add("admin");
    else if (roleId === "buyer" || roleId === "seller") legacy.add(roleId);
  }
  return [...legacy];
}
