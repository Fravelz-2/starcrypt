"use client";

import { useEffect, useMemo, useState } from "react";

import { PermissionPicker } from "@/features/admin/components/PermissionPicker";
import { useAuth } from "@/contexts/auth-context";
import {
  fetchUserAuthorization,
  updateUserAuthorization,
} from "@/lib/admin/client-api";
import { getAllSystemRoles } from "@/lib/auth/permission-catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { Permission } from "@/types/permissions";
import type { User } from "@/types/user";

type UserAuthorizationEditorProps = {
  profile: User;
  onSaved?: () => void;
};

const SYSTEM_ROLES = getAllSystemRoles();

export function UserAuthorizationEditor({
  profile,
  onSaved,
}: UserAuthorizationEditorProps) {
  const { user, refreshPermissions } = useAuth();
  const [open, setOpen] = useState(false);
  const [assignedRoleIds, setAssignedRoleIds] = useState<string[]>([]);
  const [directPermissions, setDirectPermissions] = useState<Permission[]>([]);
  const [availableRoles, setAvailableRoles] = useState(SYSTEM_ROLES);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rolesById = useMemo(
    () => new Map(availableRoles.map((role) => [role.id, role])),
    [availableRoles],
  );

  const inheritedPermissions = useMemo(() => {
    const perms = new Set<Permission>();
    for (const roleId of assignedRoleIds) {
      const role = rolesById.get(roleId);
      if (!role) continue;
      for (const perm of role.permissions) perms.add(perm);
    }
    return [...perms];
  }, [assignedRoleIds, rolesById]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const [auth, roles] = await Promise.all([
          fetchUserAuthorization(profile.id),
          import("@/lib/admin/client-api").then((m) => m.fetchAdminRoles()),
        ]);
        if (cancelled) return;
        setAssignedRoleIds(auth.assignedRoleIds);
        setDirectPermissions(auth.directPermissions);
        setAvailableRoles(roles);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Error al cargar");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, profile.id]);

  function toggleRole(roleId: string) {
    setAssignedRoleIds((current) =>
      current.includes(roleId)
        ? current.filter((id) => id !== roleId)
        : [...current, roleId],
    );
  }

  async function handleSave() {
    if (!assignedRoleIds.length) {
      setError("El usuario debe tener al menos un rol");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await updateUserAuthorization(profile.id, { assignedRoleIds, directPermissions });
      if (user?.id === profile.id) {
        await refreshPermissions();
      }
      setOpen(false);
      onSaved?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setSaving(false);
    }
  }

  const displayRoles: string[] = profile.assignedRoleIds?.length
    ? profile.assignedRoleIds
    : [
        ...profile.roles.filter((r) => r !== "both" && r !== "admin"),
        ...(profile.roles.includes("admin") ? ["superadmin"] : []),
      ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">
        {displayRoles.map((roleId) => (
          <Badge key={roleId} variant="secondary">
            {roleId}
          </Badge>
        ))}
      </div>
      <Button size="sm" variant="outline" onClick={() => setOpen((v) => !v)}>
        {open ? "Cerrar" : "Gestionar roles"}
      </Button>
      {open && (
        <div className="mt-4 space-y-4 rounded-lg border border-sc-border p-4">
          {loading ? (
            <p className="text-sm text-sc-text-muted">Cargando...</p>
          ) : (
            <>
              <div>
                <Label>Roles asignados</Label>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {availableRoles.map((role) => (
                    <label
                      key={role.id}
                      className="flex cursor-pointer items-center gap-2 rounded-md border border-sc-border p-2"
                    >
                      <input
                        type="checkbox"
                        checked={assignedRoleIds.includes(role.id)}
                        onChange={() => toggleRole(role.id)}
                      />
                      <span className="text-sm">
                        {role.name}
                        <span className="ml-1 text-xs text-sc-text-muted">
                          ({role.id})
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <Label>Permisos adicionales</Label>
                <div className="mt-2">
                  <PermissionPicker
                    value={directPermissions}
                    onChange={setDirectPermissions}
                    inheritedPermissions={inheritedPermissions}
                    customRoleMode={false}
                  />
                </div>
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <Button size="sm" onClick={() => void handleSave()} disabled={saving}>
                  {saving ? "Guardando..." : "Guardar autorización"}
                </Button>
                <p className="text-xs text-sc-text-muted">
                  Los cambios aplican al instante; si ves acceso antiguo, recarga la
                  página.
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
