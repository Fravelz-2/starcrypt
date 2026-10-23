"use client";

import { useCallback, useEffect, useState } from "react";

import { RoleForm } from "@/features/admin/components/RoleForm";
import { useAuth } from "@/contexts/auth-context";
import {
  createAdminRole,
  deleteAdminRole,
  fetchAdminRoles,
  updateAdminRole,
} from "@/lib/admin/client-api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  ResponsiveCardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { RoleDefinition } from "@/types/permissions";

export function AdminRolesPage() {
  const { hasPermission } = useAuth();
  const [roles, setRoles] = useState<RoleDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingRole, setEditingRole] = useState<RoleDefinition | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRoles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRoles(await fetchAdminRoles());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar roles");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hasPermission("roles.manage")) return;
    let cancelled = false;
    void (async () => {
      setLoading(true);
      setError(null);
      try {
        const nextRoles = await fetchAdminRoles();
        if (!cancelled) setRoles(nextRoles);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Error al cargar roles");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hasPermission]);

  if (!hasPermission("roles.manage")) {
    return <p className="p-8 text-sc-text-muted">Acceso restringido.</p>;
  }

  if (creating || editingRole) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-6 text-3xl font-bold text-sc-text">
          {creating ? "Crear rol personalizado" : `Editar rol: ${editingRole?.name}`}
        </h1>
        <RoleForm
          mode={creating ? "create" : "edit"}
          initial={editingRole ?? undefined}
          onCancel={() => {
            setCreating(false);
            setEditingRole(null);
          }}
          onSubmit={async (payload) => {
            if (creating) {
              await createAdminRole(payload);
            } else if (editingRole) {
              await updateAdminRole(editingRole.id, {
                name: payload.name,
                description: payload.description,
                permissions: payload.permissions,
              });
            }
            setCreating(false);
            setEditingRole(null);
            await loadRoles();
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-sc-text">Roles y permisos</h1>
        <Button onClick={() => setCreating(true)}>Crear rol</Button>
      </div>
      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
      {loading ? (
        <p className="mt-8 text-sc-text-muted">Cargando roles...</p>
      ) : (
        <div className="mt-8 space-y-3">
          {roles.map((role) => (
            <Card key={role.id}>
              <ResponsiveCardHeader className="sm:items-start">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-base">{role.name}</CardTitle>
                    <Badge variant={role.isSystem ? "secondary" : "default"}>
                      {role.isSystem ? "Sistema" : "Personalizado"}
                    </Badge>
                    <span className="font-mono text-xs text-sc-text-muted">
                      {role.id}
                    </span>
                  </div>
                  {role.description && (
                    <CardDescription>{role.description}</CardDescription>
                  )}
                  <p className="text-xs text-sc-text-muted">
                    {role.permissions.length} permiso
                    {role.permissions.length === 1 ? "" : "s"}
                  </p>
                </div>
                {!role.isSystem && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingRole(role)}
                    >
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        if (!confirm(`¿Eliminar el rol "${role.name}"?`)) return;
                        void deleteAdminRole(role.id).then(loadRoles);
                      }}
                    >
                      Eliminar
                    </Button>
                  </div>
                )}
              </ResponsiveCardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
