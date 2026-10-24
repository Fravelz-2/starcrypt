"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { accountNavItems, isAccountNavActive } from "@/features/account/account-nav";
import { useAuth } from "@/contexts/auth-context";
import { canBuy, canSell } from "@/lib/auth/roles";
import { isCryptoEnabled } from "@/lib/crypto/enabled";
import { cn } from "@/lib/cn";

type AccountShellProps = {
  children: React.ReactNode;
};

export function AccountShell({ children }: AccountShellProps) {
  const pathname = usePathname();
  const { user, isLoading, hasPermission, permissionsLoaded } = useAuth();
  const cryptoOn = isCryptoEnabled();

  const visibleNav = accountNavItems.filter((item) => {
    if (item.requiresCrypto && !cryptoOn) return false;
    if (!item.role) return true;
    if (!user) return true;
    if (item.role === "buyer") {
      return hasPermission("marketplace.buy") || (!permissionsLoaded && canBuy(user));
    }
    return hasPermission("marketplace.sell") || (!permissionsLoaded && canSell(user));
  });

  const activeItem =
    visibleNav.find((item) => isAccountNavActive(pathname, item.href)) ?? visibleNav[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="border-b border-sc-border pb-6">
        <p className="text-sm font-medium text-sc-yellow-text">Configuración</p>
        <h1 className="mt-1 text-3xl font-bold text-sc-text">Mi cuenta</h1>
        <p className="mt-2 text-sc-text-muted">
          {isLoading
            ? "Comprobando sesión…"
            : user
              ? `Sesión activa: ${user.email}`
              : "Inicia sesión para gestionar compras, ventas y preferencias."}
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:gap-10">
        <aside className="lg:w-60 lg:shrink-0">
          <nav
            aria-label="Secciones de cuenta"
            className={cn(
              "flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0",
            )}
          >
            {visibleNav.map((item) => {
              const active = isAccountNavActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-w-[11rem] items-start gap-3 rounded-lg border px-3 py-2.5",
                    "transition-colors lg:min-w-0",
                    active
                      ? "border-sc-yellow/40 bg-sc-surface text-sc-text"
                      : [
                          "border-transparent text-sc-text-muted",
                          "hover:border-sc-border hover:bg-sc-surface hover:text-sc-text",
                        ].join(" "),
                  )}
                >
                  <Icon
                    className={cn(
                      "mt-0.5 size-4 shrink-0",
                      active ? "text-sc-yellow-text" : "text-sc-text-muted",
                    )}
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{item.label}</span>
                    <span className="mt-0.5 hidden text-xs text-sc-text-muted lg:block">
                      {item.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 flex-1">
          {activeItem && pathname !== "/cuenta" && (
            <div className="mb-6 lg:hidden">
              <p className="text-sm font-medium text-sc-yellow-text">
                {activeItem.label}
              </p>
              <p className="mt-1 text-sm text-sc-text-muted">
                {activeItem.description}
              </p>
            </div>
          )}
          {children}
        </section>
      </div>
    </div>
  );
}
