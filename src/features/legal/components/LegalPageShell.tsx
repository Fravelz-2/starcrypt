import Link from "next/link";

import { LEGAL_LAST_UPDATED } from "@/lib/legal/constants";

type LegalPageShellProps = {
  title: string;
  children: React.ReactNode;
};

export function LegalPageShell({ title, children }: LegalPageShellProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">{title}</h1>
      <p className="mt-2 text-sm text-sc-text-muted">
        Última actualización: {LEGAL_LAST_UPDATED}
      </p>
      <article className="prose-legal mt-8 space-y-6 text-sc-text-muted [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-sc-text [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-sc-text [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc">
        {children}
      </article>
      <nav
        aria-label="Enlaces legales relacionados"
        className="mt-10 flex flex-wrap gap-4 border-t border-sc-border pt-6 text-sm"
      >
        <Link href="/terminos" className="text-sc-yellow-text hover:underline">
          Términos
        </Link>
        <Link href="/privacidad" className="text-sc-yellow-text hover:underline">
          Privacidad
        </Link>
        <Link href="/cookies" className="text-sc-yellow-text hover:underline">
          Cookies
        </Link>
        <Link href="/reembolsos" className="text-sc-yellow-text hover:underline">
          Reembolsos
        </Link>
        <Link href="/prohibidos" className="text-sc-yellow-text hover:underline">
          Contenidos prohibidos
        </Link>
        <Link href="/soporte" className="text-sc-yellow-text hover:underline">
          Soporte
        </Link>
      </nav>
      <p className="mt-8">
        <Link
          href="/"
          className="text-sm font-medium text-sc-yellow-text hover:underline"
        >
          ← Volver al inicio
        </Link>
      </p>
    </div>
  );
}
