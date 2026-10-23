"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import type { Permission } from "@/types/permissions";

type PermissionGateProps = {
  permission: Permission;
  /** Require all listed permissions instead of just `permission`. */
  allOf?: Permission[];
  children: React.ReactNode;
  assumeAuthenticated?: boolean;
  title?: string;
  description?: string;
};

export function PermissionGate({
  permission,
  allOf,
  children,
  assumeAuthenticated = false,
  title = "Permiso requerido",
  description = "Tu cuenta no tiene permiso para acceder a esta sección.",
}: PermissionGateProps) {
  const { user, isLoading, hasPermission, permissionsLoaded } = useAuth();
  const pathname = usePathname();

  const loading = isLoading || (Boolean(user) && !permissionsLoaded);

  if (loading) {
    if (assumeAuthenticated) return children;
    return (
      <div
        aria-live="polite"
        aria-busy="true"
        className="mx-auto max-w-2xl px-4 py-16 text-center text-sc-text-muted"
      >
        Cargando...
      </div>
    );
  }

  if (!user) {
    const loginHref = `${pathname}?login=1&next=${encodeURIComponent(pathname)}`;
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-sc-text">Inicia sesión</h1>
        <p className="mt-2 text-sc-text-muted">Necesitas una cuenta para continuar.</p>
        <Button asChild className="mt-6">
          <Link href={loginHref}>Iniciar sesión</Link>
        </Button>
      </div>
    );
  }

  const required = allOf ?? [permission];
  const allowed = required.every((p) => hasPermission(p));
  if (allowed) return children;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-sc-text">{title}</h1>
      <p className="mt-2 text-sc-text-muted">{description}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button variant="ghost" asChild>
          <Link href="/">Volver al inicio</Link>
        </Button>
      </div>
    </div>
  );
}
