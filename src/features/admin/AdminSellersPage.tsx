"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { ExternalLinkIcon } from "lucide-react";

import {
  AdminPageRestricted,
  useAdminPageAccess,
} from "@/features/admin/hooks/use-admin-page-access";
import { useAuth } from "@/contexts/auth-context";
import { setSellerVerified } from "@/lib/admin/client-api";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { formatSellerPublicStats } from "@/lib/marketplace/seller-rating";
import { resolveSellerAvatarUrl } from "@/lib/auth/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  ResponsiveCardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/ui/user-avatar";
import { cn } from "@/lib/cn";
import type { Seller } from "@/types/marketplace";

type VerificationFilter = "all" | "verified" | "pending";

const filterOptions: { value: VerificationFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "verified", label: "Aprobados" },
  { value: "pending", label: "Pendientes" },
];

export function AdminSellersPage() {
  const { allowed } = useAdminPageAccess("sellers.view.any");
  const { hasPermission } = useAuth();
  const canVerify = hasPermission("sellers.verify");
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [filter, setFilter] = useState<VerificationFilter>("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured() || !allowed) return;

    let cancelled = false;
    let unsub: (() => void) | undefined;

    void getDb().then((db) => {
      if (cancelled) return;
      unsub = onSnapshot(collection(db, "sellers"), (snap) => {
        setSellers(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Seller));
      });
    });

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [allowed]);

  const filteredSellers = useMemo(() => {
    const query = search.trim().toLowerCase();
    const next: Seller[] = [];

    for (const seller of sellers) {
      if (filter === "verified" && !seller.verified) continue;
      if (filter === "pending" && seller.verified) continue;
      if (
        query &&
        !seller.name.toLowerCase().includes(query) &&
        !seller.slug.toLowerCase().includes(query)
      ) {
        continue;
      }
      next.push(seller);
    }

    return next.sort((a, b) => a.name.localeCompare(b.name, "es"));
  }, [filter, search, sellers]);

  async function handleToggleVerified(seller: Seller) {
    setBusyId(seller.id);
    try {
      await setSellerVerified(seller.id, !seller.verified);
    } finally {
      setBusyId(null);
    }
  }

  if (!allowed) return <AdminPageRestricted />;

  const pendingCount = sellers.filter((seller) => !seller.verified).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Vendedores</h1>
      <p className="mt-2 text-sc-text-muted">
        {sellers.length} vendedores · {pendingCount} pendientes de aprobación
      </p>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {filterOptions.map((option) => (
            <Button
              key={option.value}
              size="sm"
              variant={filter === option.value ? "default" : "secondary"}
              onClick={() => setFilter(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
        <Input
          type="search"
          placeholder="Buscar por nombre o slug…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="max-w-xs"
        />
      </div>

      <div className="mt-8 space-y-3">
        {filteredSellers.map((seller) => {
          const stats = formatSellerPublicStats(seller, "ventas completadas");

          return (
            <Card key={seller.id}>
              <ResponsiveCardHeader className="sm:items-start">
                <div className="flex min-w-0 flex-1 gap-4">
                  <UserAvatar
                    name={seller.name}
                    src={resolveSellerAvatarUrl(seller)}
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-base">{seller.name}</CardTitle>
                      <Badge variant={seller.verified ? "fiat" : "secondary"}>
                        {seller.verified ? "Aprobado" : "Pendiente"}
                      </Badge>
                    </div>
                    <CardDescription className="mt-1">
                      /{seller.slug} · {stats.ratingText} · {stats.salesText}
                    </CardDescription>
                    {seller.bio && (
                      <p className="mt-2 line-clamp-2 text-sm text-sc-text-muted">
                        {seller.bio}
                      </p>
                    )}
                    <Link
                      href={`/vendedor/${seller.slug}`}
                      className={cn(
                        "mt-2 inline-flex items-center gap-1 text-sm",
                        "text-sc-yellow-text hover:underline",
                      )}
                    >
                      Ver perfil público
                      <ExternalLinkIcon className="size-3" />
                    </Link>
                  </div>
                </div>
                {canVerify && (
                  <Button
                    size="sm"
                    variant={seller.verified ? "secondary" : "default"}
                    disabled={busyId === seller.id}
                    onClick={() => void handleToggleVerified(seller)}
                  >
                    {seller.verified ? "Revocar aprobación" : "Aprobar vendedor"}
                  </Button>
                )}
              </ResponsiveCardHeader>
            </Card>
          );
        })}
        {filteredSellers.length === 0 && (
          <p className="text-sc-text-muted">
            No hay vendedores que coincidan con el filtro.
          </p>
        )}
      </div>
    </div>
  );
}
