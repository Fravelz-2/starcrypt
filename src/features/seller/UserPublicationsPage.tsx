"use client";

import Link from "next/link";

import { useAuth } from "@/contexts/auth-context";
import { useUserListings } from "@/contexts/listings-context";
import { UserListingRow } from "@/features/seller/UserListingRow";
import { resolveUserSellerId } from "@/lib/marketplace/resolve-user-seller-id";
import { Button } from "@/components/ui/button";

export function UserPublicationsPage() {
  const { user, isLoading } = useAuth();
  const { getListingsBySellerId } = useUserListings();

  if (isLoading) {
    return <p className="px-4 py-16 text-center text-sc-text-muted">Cargando…</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-sc-text">Mis publicaciones</h1>
        <p className="mt-2 text-sc-text-muted">Inicia sesión para ver tus listings.</p>
        <Button asChild className="mt-6">
          <Link href="/cuenta">Ingresar</Link>
        </Button>
      </div>
    );
  }

  const sellerId = resolveUserSellerId(user);
  const listings = getListingsBySellerId(sellerId);
  const draftCount = listings.filter((listing) => listing.status === "draft").length;
  const activeCount = listings.filter((listing) => listing.status === "active").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sc-text">Mis publicaciones</h1>
          <p className="mt-2 text-sc-text-muted">
            {listings.length} publicaciones · {draftCount} borrador
            {draftCount === 1 ? "" : "es"} · {activeCount} activo
            {activeCount === 1 ? "" : "s"}
          </p>
        </div>
        <Button asChild>
          <Link href="/vender">Crear publicación</Link>
        </Button>
      </div>

      {listings.length === 0 ? (
        <p className="mt-10 text-sc-text-muted">Aún no has publicado nada.</p>
      ) : (
        <div className="mt-10 space-y-4">
          {listings.map((listing) => (
            <UserListingRow key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
