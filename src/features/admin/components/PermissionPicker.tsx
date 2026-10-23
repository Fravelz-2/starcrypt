"use client";

import { useMemo, useState } from "react";

import {
  PERMISSION_CATALOG,
  permissionsByGroup,
  type PermissionMeta,
} from "@/lib/auth/permission-catalog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Permission } from "@/types/permissions";

const EMPTY_PERMISSIONS: Permission[] = [];

type PermissionPickerProps = {
  value: Permission[];
  onChange: (permissions: Permission[]) => void;
  /** Permissions granted via assigned roles (shown checked and disabled). */
  inheritedPermissions?: Permission[];
  /** Hide system-only permissions (for custom roles). */
  customRoleMode?: boolean;
  disabled?: boolean;
};

export function PermissionPicker({
  value,
  onChange,
  inheritedPermissions = EMPTY_PERMISSIONS,
  customRoleMode = false,
  disabled = false,
}: PermissionPickerProps) {
  const [search, setSearch] = useState("");
  const grouped = useMemo(() => permissionsByGroup(), []);
  const inheritedSet = useMemo(
    () => new Set(inheritedPermissions),
    [inheritedPermissions],
  );

  const visibleCatalog = useMemo(() => {
    if (!customRoleMode) return PERMISSION_CATALOG;
    return PERMISSION_CATALOG.filter((p) => !p.systemOnly);
  }, [customRoleMode]);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    const entries = Object.entries(grouped).map(([group, items]) => {
      const visible = items.filter((item) =>
        visibleCatalog.some((meta) => meta.id === item.id),
      );
      if (!q) return [group, visible] as const;
      const filtered = visible.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q),
      );
      return [group, filtered] as const;
    });
    return entries.filter(([, items]) => items.length > 0);
  }, [grouped, search, visibleCatalog]);

  const inheritedOnlyCount = useMemo(
    () => inheritedPermissions.filter((p) => !value.includes(p)).length,
    [inheritedPermissions, value],
  );

  function toggle(permission: Permission) {
    if (disabled || inheritedSet.has(permission)) return;
    if (value.includes(permission)) {
      onChange(value.filter((p) => p !== permission));
    } else {
      onChange([...value, permission]);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="permission-search">Buscar permisos</Label>
        <Input
          id="permission-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ej. listings, payouts..."
          className="mt-1"
          disabled={disabled}
        />
      </div>
      <p className="text-sm text-sc-text-muted">
        {value.length} adicional{value.length === 1 ? "" : "es"} · {inheritedOnlyCount}{" "}
        heredado{inheritedOnlyCount === 1 ? "" : "s"} de roles
      </p>
      <div className="max-h-96 space-y-6 overflow-y-auto rounded-lg border border-sc-border p-4">
        {filteredGroups.map(([group, items]) => (
          <fieldset key={group} disabled={disabled}>
            <legend className="mb-2 text-sm font-semibold text-sc-text">{group}</legend>
            <div className="space-y-2">
              {items.map((item) => {
                const inherited = inheritedSet.has(item.id);
                const checked = inherited || value.includes(item.id);
                return (
                  <PermissionCheckbox
                    key={item.id}
                    item={item}
                    checked={checked}
                    inherited={inherited}
                    onToggle={() => toggle(item.id)}
                  />
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
    </div>
  );
}

function PermissionCheckbox({
  item,
  checked,
  inherited,
  onToggle,
}: {
  item: PermissionMeta;
  checked: boolean;
  inherited: boolean;
  onToggle: () => void;
}) {
  return (
    <label
      className={`hover:bg-sc-bg-muted/50 flex items-start gap-3 rounded-md p-2 ${
        inherited ? "cursor-default opacity-80" : "cursor-pointer"
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={inherited}
        onChange={onToggle}
        className="mt-1 size-4 rounded border-sc-border"
      />
      <span>
        <span className="block text-sm font-medium text-sc-text">
          {item.label}
          {inherited && (
            <span className="ml-2 text-xs font-normal text-sc-text-muted">vía rol</span>
          )}
        </span>
        <span className="block text-xs text-sc-text-muted">{item.description}</span>
        <span className="mt-0.5 block font-mono text-[10px] text-sc-text-muted">
          {item.id}
        </span>
      </span>
    </label>
  );
}
