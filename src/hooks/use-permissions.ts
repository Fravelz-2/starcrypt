"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { hasPermission as checkPermission } from "@/lib/auth/authorize";
import { fetchPermissionsWithFreshClaims } from "@/lib/auth/refresh-auth-claims";
import type { Permission } from "@/types/permissions";

type PermissionsState = {
  permissions: Set<Permission>;
  assignedRoleIds: string[];
  directPermissions: Permission[];
  banned: boolean;
  loaded: boolean;
};

const EMPTY: PermissionsState = {
  permissions: new Set(),
  assignedRoleIds: [],
  directPermissions: [],
  banned: false,
  loaded: false,
};

async function fetchPermissionsState(): Promise<PermissionsState> {
  try {
    const data = await fetchPermissionsWithFreshClaims();
    if (!data) return { ...EMPTY, loaded: true };
    return {
      permissions: new Set(data.permissions),
      assignedRoleIds: data.assignedRoleIds,
      directPermissions: data.directPermissions,
      banned: data.banned,
      loaded: true,
    };
  } catch {
    return { ...EMPTY, loaded: true };
  }
}

export function usePermissionsLoader(enabled: boolean) {
  const [state, setState] = useState<PermissionsState>(EMPTY);

  const refreshPermissions = useCallback(async () => {
    if (!enabled) return;
    setState(await fetchPermissionsState());
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    void fetchPermissionsState().then((next) => {
      if (!cancelled) setState(next);
    });
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  const hasPermission = useCallback(
    (permission: Permission) => checkPermission(enabled ? state : EMPTY, permission),
    [enabled, state],
  );

  const effectiveState = enabled ? state : EMPTY;

  return useMemo(
    () => ({
      permissions: effectiveState.permissions,
      assignedRoleIds: effectiveState.assignedRoleIds,
      directPermissions: effectiveState.directPermissions,
      permissionsLoaded: effectiveState.loaded,
      hasPermission,
      refreshPermissions,
    }),
    [effectiveState, hasPermission, refreshPermissions],
  );
}

export type UsePermissionsValue = ReturnType<typeof usePermissionsLoader>;
