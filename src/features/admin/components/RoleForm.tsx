"use client";

import { useState } from "react";

import { PermissionPicker } from "@/features/admin/components/PermissionPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Permission, RoleDefinition } from "@/types/permissions";

type RoleFormProps = {
  initial?: Partial<RoleDefinition>;
  onSubmit: (payload: {
    id: string;
    name: string;
    description?: string;
    permissions: Permission[];
  }) => Promise<void>;
  onCancel: () => void;
  mode: "create" | "edit";
};

export function RoleForm({ initial, onSubmit, onCancel, mode }: RoleFormProps) {
  const [id, setId] = useState(initial?.id ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [permissions, setPermissions] = useState<Permission[]>(
    initial?.permissions ?? [],
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        id: id.trim(),
        name: name.trim(),
        description: description.trim() || undefined,
        permissions,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar el rol");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
      {mode === "create" && (
        <div>
          <Label htmlFor="role-id">Id del rol (slug)</Label>
          <Input
            id="role-id"
            value={id}
            onChange={(e) =>
              setId(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
            }
            placeholder="content-reviewer"
            pattern="^[a-z0-9-]+$"
            required
            className="mt-1"
          />
        </div>
      )}
      <div>
        <Label htmlFor="role-name">Nombre</Label>
        <Input
          id="role-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="mt-1"
        />
      </div>
      <div>
        <Label htmlFor="role-description">Descripción</Label>
        <Input
          id="role-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1"
        />
      </div>
      <PermissionPicker
        value={permissions}
        onChange={setPermissions}
        customRoleMode={mode === "create" || !initial?.isSystem}
      />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <div className="flex gap-3">
        <Button type="submit" disabled={submitting || permissions.length === 0}>
          {submitting
            ? "Guardando..."
            : mode === "create"
              ? "Crear rol"
              : "Guardar cambios"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
