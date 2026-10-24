"use client";

import { useState } from "react";
import { ShoppingBagIcon, StoreIcon } from "lucide-react";

import { useAuth } from "@/contexts/auth-context";
import {
  accountRolesLabel,
  normalizeAccountRoles,
  type AccountRole,
} from "@/lib/auth/roles";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  ResponsiveCardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/cn";

const roleOptions: {
  role: AccountRole;
  title: string;
  description: string;
  icon: typeof ShoppingBagIcon;
}[] = [
  {
    role: "buyer",
    title: "Comprador",
    description: "Explorar productos, usar el carrito y completar compras.",
    icon: ShoppingBagIcon,
  },
  {
    role: "seller",
    title: "Vendedor",
    description: "Publicar listings, gestionar ventas y solicitar cobros.",
    icon: StoreIcon,
  },
];

export function RoleSettingsPage() {
  const { user, isLoading, updateUserRoles } = useAuth();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (isLoading) {
    return <p className="text-sm text-sc-text-muted">Cargando…</p>;
  }

  if (!user) {
    return (
      <div className="rounded-lg border border-sc-border bg-sc-surface p-8 text-center">
        <h2 className="text-xl font-semibold text-sc-text">Roles y preferencias</h2>
        <p className="mt-2 text-sm text-sc-text-muted">
          Inicia sesión para gestionar tus roles.
        </p>
      </div>
    );
  }

  const activeRoles = normalizeAccountRoles(user.roles);

  async function toggleRole(role: AccountRole) {
    const hasRole = activeRoles.includes(role);
    const nextRoles = hasRole
      ? activeRoles.filter((entry) => entry !== role)
      : [...activeRoles, role];

    if (nextRoles.length === 0) {
      setError("Debes mantener al menos un rol activo.");
      setMessage(null);
      return;
    }

    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await updateUserRoles(nextRoles);
      setMessage("Roles actualizados.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron guardar los cambios. Inténtalo de nuevo.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-sc-text">Roles y preferencias</h2>
      <p className="mt-2 text-sm text-sc-text-muted">
        Activa o desactiva lo que quieres hacer en Starcrypt. Configuración actual:{" "}
        <span className="text-sc-text">{accountRolesLabel(activeRoles)}</span>.
      </p>

      <div className="mt-8 grid gap-4">
        {roleOptions.map((option) => {
          const enabled = activeRoles.includes(option.role);
          const Icon = option.icon;
          return (
            <Card
              key={option.role}
              className={cn(enabled ? "border-sc-yellow/50" : "border-sc-border")}
            >
              <ResponsiveCardHeader className="sm:items-start">
                <div className="flex gap-3">
                  <Icon className="mt-1 size-5 text-sc-yellow-text" />
                  <div>
                    <CardTitle className="text-lg">{option.title}</CardTitle>
                    <CardDescription>{option.description}</CardDescription>
                  </div>
                </div>
                <Button
                  variant={enabled ? "secondary" : "outline"}
                  size="sm"
                  disabled={saving}
                  onClick={() => toggleRole(option.role)}
                >
                  {enabled ? "Activo" : "Activar"}
                </Button>
              </ResponsiveCardHeader>
              {enabled && (
                <CardContent className="pt-0 text-sm text-sc-text-muted">
                  {option.role === "buyer"
                    ? "Puedes comprar en el marketplace y ver tus pedidos."
                    : "Puedes preparar borradores; un administrador debe aprobar tu cuenta para publicar y cobrar."}
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>

      {error && <p className="mt-4 text-sm text-sc-negative">{error}</p>}
      {message && <p className="mt-4 text-sm text-sc-positive">{message}</p>}
    </div>
  );
}
