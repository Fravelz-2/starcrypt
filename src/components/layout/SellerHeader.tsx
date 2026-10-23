import Link from "next/link";

import { SellerHeaderActions } from "@/components/layout/SellerHeaderActions";
import {
  SellerHeaderMobileNav,
  SellerHeaderNav,
} from "@/components/layout/SellerHeaderNav";
import { cn } from "@/lib/cn";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function SellerHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-sc-border bg-sc-bg">
      {/* Nav breakpoint: lg — desktop links + hamburger below lg (see SellerHeaderNav) */}
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/vendedores" className="flex shrink-0 items-center gap-2">
          <span className="text-xl font-bold text-sc-yellow-text">Starcrypt</span>
          <span
            className={cn(
              "hidden rounded-md bg-sc-surface px-2 py-0.5",
              "text-xs font-medium text-sc-text-muted sm:inline",
            )}
          >
            Vendedores
          </span>
        </Link>

        <SellerHeaderNav />

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <SellerHeaderActions />
        </div>
      </div>

      <SellerHeaderMobileNav />
    </header>
  );
}
