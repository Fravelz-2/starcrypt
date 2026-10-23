import Link from "next/link";

import { Button } from "@/components/ui/button";

export function AdminAccessDenied() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-sc-text">Acceso restringido</h1>
      <p className="mt-2 text-sc-text-muted">
        Tu cuenta no tiene permisos de administrador.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Volver al marketplace</Link>
      </Button>
    </div>
  );
}
