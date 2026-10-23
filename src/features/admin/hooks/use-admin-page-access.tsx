"use client";

import { useAuth } from "@/contexts/auth-context";
import type { Permission } from "@/types/permissions";

export function useAdminPageAccess(permission: Permission) {
  const { hasPermission, permissionsLoaded, user } = useAuth();
  return {
    allowed: permissionsLoaded && hasPermission(permission),
    loading: Boolean(user) && !permissionsLoaded,
  };
}

export function AdminPageRestricted() {
  return <p className="p-8 text-sc-text-muted">Acceso restringido.</p>;
}
