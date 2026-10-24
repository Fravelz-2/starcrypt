"use client";

import Link from "next/link";

import { useAuth } from "@/contexts/auth-context";
import { useUserListings } from "@/contexts/listings-context";
import { EditListingForm } from "@/features/listings/components/EditListingForm";
import { resolveUserSellerId } from "@/lib/marketplace/resolve-user-seller-id";
import { Button } from "@/components/ui/button";
import type { Category } from "@/types/marketplace";

type EditListingPageProps = {
  listingId: string;
  categories: Category[];
};

export function EditListingPage({ listingId, categories }: EditListingPageProps) {
  const { user, isLoading: authLoading } = useAuth();
  const { getListingsBySellerId, isLoading } = useUserListings();

  if (authLoading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sc-text-muted">
        Cargando…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-sc-text-muted">Inicia sesión para editar tu publicación.</p>
        <Button asChild className="mt-4">
          <Link href="/cuenta">Ingresar</Link>
        </Button>
      </div>
    );
  }

  const sellerId = resolveUserSellerId(user);
  const listing = getListingsBySellerId(sellerId).find((item) => item.id === listingId);

  if (isLoading && !listing) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sc-text-muted">
        Cargando publicación…
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-sc-text">Publicación no encontrada</h1>
        <p className="mt-2 text-sc-text-muted">
          No tienes permiso para editar esta publicación o ya no existe.
        </p>
        <Button asChild className="mt-6">
          <Link href="/panel/publicaciones">Volver a mis publicaciones</Link>
        </Button>
      </div>
    );
  }

  if (listing.status === "sold") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-sc-text">Publicación vendida</h1>
        <p className="mt-2 text-sc-text-muted">
          Los productos vendidos ya no se pueden editar.
        </p>
        <Button asChild className="mt-6">
          <Link href="/panel/publicaciones">Volver a mis publicaciones</Link>
        </Button>
      </div>
    );
  }

  return <EditListingForm key={listing.id} listing={listing} categories={categories} />;
}
