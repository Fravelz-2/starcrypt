import Link from "next/link";

import { MarketplaceScopeNote } from "@/features/payments/MarketplaceScopeNote";
import { SITE_COPYRIGHT_YEAR } from "@/lib/site-year";

const footerLinks = [
  { href: "/terminos", label: "Términos" },
  { href: "/privacidad", label: "Privacidad" },
  { href: "/cookies", label: "Cookies" },
  { href: "/reembolsos", label: "Reembolsos" },
  { href: "/prohibidos", label: "Prohibidos" },
  { href: "/soporte", label: "Soporte" },
  { href: "/vendedores", label: "Vender en Starcrypt" },
];

export function BuyerFooter() {
  return (
    <footer className="mt-auto border-t border-sc-border bg-sc-bg-elevated">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-bold text-sc-yellow-text">Starcrypt</p>
            <p className="mt-1 text-sm text-sc-text-muted">
              Marketplace C2C con paneles, Mercado Pago y dinero virtual asignado.
            </p>
          </div>
          <nav
            aria-label="Enlaces legales y vendedores"
            className="flex flex-wrap gap-4"
          >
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
          © {SITE_COPYRIGHT_YEAR} Starcrypt. Marketplace para compradores.
        </p>
      </div>
    </footer>
  );
}
