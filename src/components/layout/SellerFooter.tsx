import Link from "next/link";

import { MarketplaceScopeNote } from "@/features/payments/MarketplaceScopeNote";
import { SITE_COPYRIGHT_YEAR } from "@/lib/site-year";

const footerLinks = [
  { href: "/vendedores#beneficios", label: "Beneficios" },
  { href: "/vendedores#faq", label: "Preguntas frecuentes" },
  { href: "/panel", label: "Panel de vendedor" },
  { href: "/", label: "Ir a comprar" },
];

export function SellerFooter() {
  return (
    <footer className="mt-auto border-t border-sc-border bg-sc-bg-elevated">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-bold text-sc-yellow-text">
              Starcrypt Vendedores
            </p>
            <p className="mt-1 text-sm text-sc-text-muted">
              Publica y vende. Mercado Pago espera sus llaves; el dinero virtual ya
              mueve pedidos.
            </p>
          </div>
          <nav className="flex flex-wrap gap-4">
            {footerLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm text-sc-text-muted transition-colors hover:text-sc-text"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <MarketplaceScopeNote compact />
        <p className="text-xs text-sc-text-muted">
          © {SITE_COPYRIGHT_YEAR} Starcrypt. Centro de vendedores.
        </p>
      </div>
    </footer>
  );
}
