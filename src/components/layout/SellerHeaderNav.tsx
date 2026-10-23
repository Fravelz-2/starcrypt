"use client";

import Link from "next/link";
import { LayoutDashboardIcon, MenuIcon, PlusCircleIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/cn";
import type { LucideIcon } from "lucide-react";

type SellerNavLink = {
  href: string;
  label: string;
  icon?: LucideIcon;
};

const navLinks: SellerNavLink[] = [
  { href: "/vendedores#beneficios", label: "Beneficios" },
  { href: "/vendedores#faq", label: "FAQ" },
  { href: "/panel", label: "Panel", icon: LayoutDashboardIcon },
  { href: "/vender", label: "Publicar", icon: PlusCircleIcon },
];

const mobileQuickLinks = navLinks.filter(
  (link) => link.href === "/panel" || link.href === "/vender",
);

type SellerHeaderNavProps = {
  linkClassName?: string;
};

export function SellerHeaderNav({ linkClassName }: SellerHeaderNavProps) {
  return (
    <>
      <nav
        aria-label="Navegación vendedores (escritorio)"
        className="hidden items-center gap-1 lg:flex"
      >
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-2",
              "text-sm font-medium text-sc-text-muted",
              "transition-colors hover:bg-sc-surface hover:text-sc-text",
              linkClassName,
            )}
          >
            {link.icon && <link.icon className="size-4" />}
            {link.label}
          </Link>
        ))}
      </nav>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Menú de vendedores"
          >
            <MenuIcon className="size-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-52">
          {navLinks.map((link) => (
            <DropdownMenuItem key={link.href} asChild>
              <Link href={link.href} className="flex items-center gap-2">
                {link.icon && <link.icon className="size-4" />}
                {link.label}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

export function SellerHeaderMobileNav() {
  return (
    <nav
      aria-label="Navegación vendedores (móvil)"
      className="flex items-center gap-2 border-t border-sc-border px-4 py-2 lg:hidden"
    >
      {mobileQuickLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg",
            "text-center text-sm font-medium text-sc-text-muted",
            "transition-colors hover:bg-sc-surface hover:text-sc-text",
          )}
        >
          {link.icon && <link.icon className="size-4 shrink-0" />}
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
