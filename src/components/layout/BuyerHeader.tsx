"use client";

import Link from "next/link";
import { SearchIcon } from "lucide-react";

import { BuyerPrimaryNav } from "@/components/layout/BuyerPrimaryNav";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { BuyerAccountMenu } from "@/components/layout/BuyerAccountMenu";
import { CartButton } from "@/features/cart/CartButton";
import { ProductSearchInput } from "@/features/listings/components/ProductSearchInput";
import { Button } from "@/components/ui/button";

export function BuyerHeader() {
  return (
    <header
      className="sticky top-0 z-40 border-b border-sc-border bg-sc-bg"
      style={{ viewTransitionName: "site-header" }}
    >
      {/* Nav breakpoint: sm — mobile row below header (see BuyerPrimaryNav) */}
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="text-xl font-bold text-sc-yellow-text">Starcrypt</span>
        </Link>

        <div className="hidden min-w-0 flex-1 justify-center px-1 sm:flex sm:px-4 lg:px-6">
          <ProductSearchInput
            id="buyer-header-search"
            className="w-full max-w-sm sm:max-w-md lg:max-w-lg"
            inputClassName="w-full"
            showIcon
          />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
          <Button variant="ghost" size="icon" className="sm:hidden" asChild>
            <Link href="/explorar" aria-label="Buscar productos">
              <SearchIcon className="size-5" />
            </Link>
          </Button>

          <nav
            aria-label="Navegación principal (escritorio)"
            className="hidden items-center gap-1 sm:flex"
          >
            <BuyerPrimaryNav
              linkClassName={cn(
                "min-h-11 rounded-lg px-2 py-2 text-sm font-medium text-sc-text-muted",
                "transition-colors hover:bg-sc-surface hover:text-sc-text lg:px-3",
              )}
            />
          </nav>

          <ThemeToggle />
          <CartButton />
          <BuyerAccountMenu />
        </div>
      </div>

      <nav
        aria-label="Navegación principal (móvil)"
        className="flex items-center gap-2 border-t border-sc-border px-4 py-2 sm:hidden"
      >
        <BuyerPrimaryNav
          linkClassName={cn(
            "flex min-h-11 flex-1 items-center justify-center rounded-lg",
            "text-center text-sm font-medium text-sc-text-muted",
            "transition-colors hover:bg-sc-surface hover:text-sc-text",
          )}
        />
      </nav>
    </header>
  );
}
