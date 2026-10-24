"use client";

import Link from "next/link";

import { accountNavItems } from "@/features/account/account-nav";
import { ProfileSettingsCard } from "@/features/account/components/ProfileSettingsCard";
import { VirtualBalanceAccountCard } from "@/features/payments/VirtualBalanceAccountCard";
import { useAuth } from "@/contexts/auth-context";
import { canBuy, canSell } from "@/lib/auth/roles";
import { isCryptoEnabled } from "@/lib/crypto/enabled";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  ResponsiveCardHeader,
  CardTitle,
} from "@/components/ui/card";

export function AccountOverviewPage() {
  const { user, isLoading, hasPermission, permissionsLoaded } = useAuth();
  const cryptoOn = isCryptoEnabled();

  const quickLinks = accountNavItems.filter((item) => {
    if (item.href === "/cuenta") return false;
    if (item.requiresCrypto && !cryptoOn) return false;
    if (!user || !item.role) return true;
    return item.role === "buyer"
      ? hasPermission("marketplace.buy") || (!permissionsLoaded && canBuy(user))
      : hasPermission("marketplace.sell") || (!permissionsLoaded && canSell(user));
  });

  if (isLoading) {
    return <p className="text-sm text-sc-text-muted">Cargando…</p>;
  }

  if (!user) {
    return (
      <div className="rounded-lg border border-sc-border bg-sc-surface p-8 text-center">
        <h2 className="text-xl font-semibold text-sc-text">Accede a tu cuenta</h2>
        <p className="mt-2 text-sm text-sc-text-muted">
          Usa el menú lateral para explorar comprador, vendedor y preferencias cuando
          hayas iniciado sesión.
        </p>
        <p className="mt-6 text-sm text-sc-text-muted">
          ¿Quieres vender?{" "}
          <Button variant="ghost" asChild className="h-auto p-0 text-sc-yellow-text">
            <Link href="/vendedores">Ir al centro de vendedores</Link>
          </Button>
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <ProfileSettingsCard user={user} key={user.id} />
      <VirtualBalanceAccountCard />

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-sc-text">Accesos rápidos</h2>
          <p className="mt-1 text-sm text-sc-text-muted">
            También puedes usar el menú lateral para ir a cada sección.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <Card className="h-full transition-colors hover:border-sc-yellow/40">
                  <ResponsiveCardHeader className="gap-3 sm:items-center">
                    <Icon className="size-5 text-sc-yellow-text" />
                    <CardTitle className="text-base">{item.label}</CardTitle>
                  </ResponsiveCardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-sc-text-muted">{item.description}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
