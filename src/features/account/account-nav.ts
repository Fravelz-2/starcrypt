import {
  LayoutDashboardIcon,
  PackageIcon,
  SettingsIcon,
  ShieldIcon,
  ShoppingBagIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";

import type { AccountRole } from "@/lib/auth/roles";

export type AccountNavItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  role: AccountRole | null;
  /** Hide from nav when crypto runtime flag is off. */
  requiresCrypto?: boolean;
};

export const accountNavItems: AccountNavItem[] = [
  {
    href: "/cuenta",
    label: "Resumen",
    description: "Vista general de tu cuenta.",
    icon: LayoutDashboardIcon,
    role: null,
  },
  {
    href: "/cuenta/comprador",
    label: "Comprador",
    description: "Pedidos, historial de compras y favoritos.",
    icon: ShoppingBagIcon,
    role: "buyer",
  },
  {
    href: "/cuenta/vendedor",
    label: "Vendedor",
    description: "Listings, ventas e ingresos.",
    icon: PackageIcon,
    role: "seller",
  },
  {
    href: "/cuenta/wallet",
    label: "Wallet",
    description: "Conexión de wallet y balances crypto.",
    icon: WalletIcon,
    role: null,
    requiresCrypto: true,
  },
  {
    href: "/cuenta/preferencias",
    label: "Roles y preferencias",
    description: "Activa o desactiva comprador y vendedor.",
    icon: SettingsIcon,
    role: null,
  },
  {
    href: "/cuenta/privacidad",
    label: "Privacidad",
    description: "Solicitud de borrado y derechos RGPD.",
    icon: ShieldIcon,
    role: null,
  },
];

export function isAccountNavActive(pathname: string, href: string): boolean {
  if (href === "/cuenta") return pathname === "/cuenta";
  return pathname === href || pathname.startsWith(`${href}/`);
}
