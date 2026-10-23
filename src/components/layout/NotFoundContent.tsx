import Link from "next/link";

import { Button } from "@/components/ui/button";

export function NotFoundContent() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-sm font-medium text-sc-yellow-text">404</p>
      <h1 className="mt-3 text-3xl font-bold text-sc-text">Página no encontrada</h1>
      <p className="mt-3 text-sc-text-muted">
        El enlace puede estar roto o el contenido ya no está disponible.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/explorar">Explorar productos</Link>
        </Button>
        <Button variant="secondary" asChild>
          <Link href="/">Ir al inicio</Link>
        </Button>
      </div>
    </div>
  );
}
