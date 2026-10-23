"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { ListingCard } from "@/features/listings/components/ListingCard";
import { CategoryLabel } from "@/features/listings/components/CategoryLabel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Category, Listing, PaymentMethod, Seller } from "@/types/marketplace";
import { isListingPubliclyViewable } from "@/lib/marketplace/listing-status";

type ExploreGridProps = {
  listings: Listing[];
  categories: Category[];
  sellersById: Record<string, Seller>;
  categoriesById: Record<string, Category>;
  marketplaceAvailable: boolean;
};

const VALID_PAYMENTS = new Set<string>(["fiat", "crypto", "both"]);
const VALID_SORTS = new Set<string>(["featured", "price-asc", "price-desc"]);

function readFilterParam(
  searchParams: URLSearchParams,
  key: string,
  allowed: Set<string>,
  fallback: string,
) {
  const value = searchParams.get(key);
  if (value && allowed.has(value)) return value;
  return fallback;
}

export function ExploreGrid({
  listings,
  categories,
  sellersById,
  categoriesById,
  marketplaceAvailable,
}: ExploreGridProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const featuredOnly = searchParams.get("destacados") === "1";

  const categoryIds = useMemo(
    () => new Set(categories.map((cat) => cat.id)),
    [categories],
  );

  const category = readFilterParam(searchParams, "category", categoryIds, "all");
  const payment = readFilterParam(searchParams, "payment", VALID_PAYMENTS, "all");
  const sort = readFilterParam(searchParams, "sort", VALID_SORTS, "featured");

  const hasActiveFilters =
    category !== "all" ||
    payment !== "all" ||
    sort !== "featured" ||
    searchQuery.length > 0 ||
    featuredOnly;

  function updateExploreParams(patch: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (!value || value === "all") params.delete(key);
      else params.set(key, value);
    }
    const qs = params.toString();
    router.replace(qs ? `/explorar?${qs}` : "/explorar", { scroll: false });
  }

  function resetFilters() {
    router.replace("/explorar");
  }

  const filtered = useMemo(() => {
    let result = listings.filter((listing) =>
      isListingPubliclyViewable(listing.status),
    );

    if (featuredOnly) {
      result = result.filter((listing) => listing.featured);
    }

    if (category !== "all") {
      result = result.filter((listing) => listing.categoryId === category);
    }

    if (payment !== "all") {
      result = result.filter((listing) =>
        listing.paymentMethods.includes(payment as PaymentMethod),
      );
    }

    if (searchQuery) {
      result = result.filter((listing) => {
        const haystack = `${listing.title} ${listing.description}`.toLowerCase();
        return haystack.includes(searchQuery);
      });
    }

    if (sort === "price-asc") {
      result = result.toSorted((a, b) => a.priceFiat.amount - b.priceFiat.amount);
    } else if (sort === "price-desc") {
      result = result.toSorted((a, b) => b.priceFiat.amount - a.priceFiat.amount);
    } else if (sort === "featured") {
      result = result.toSorted((a, b) => Number(b.featured) - Number(a.featured));
    }

    return result;
  }, [category, payment, sort, listings, searchQuery, featuredOnly]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-sc-text">Explorar marketplace</h1>
        <p className="mt-2 text-sc-text-muted">
          {filtered.length} productos
          {searchQuery ? ` para «${searchParams.get("q")}»` : ""}
          {featuredOnly ? " destacados" : ""} — filtra por categoría y método de pago.
        </p>
      </div>

      <div className="mb-8 grid gap-4 rounded-lg border border-sc-border bg-sc-surface p-4 sm:grid-cols-3">
        <div className="grid gap-2">
          <Label htmlFor="explore-category">Categoría</Label>
          <Select
            value={category}
            onValueChange={(value) => updateExploreParams({ category: value })}
          >
            <SelectTrigger id="explore-category">
              <SelectValue placeholder="Todas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  <CategoryLabel category={cat} />
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="explore-payment">Método de pago</Label>
          <Select
            value={payment}
            onValueChange={(value) => updateExploreParams({ payment: value })}
          >
            <SelectTrigger id="explore-payment">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="fiat">Solo fiat</SelectItem>
              <SelectItem value="crypto">Solo crypto</SelectItem>
              <SelectItem value="both">Fiat + crypto</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="explore-sort">Ordenar</Label>
          <Select
            value={sort}
            onValueChange={(value) => updateExploreParams({ sort: value })}
          >
            <SelectTrigger id="explore-sort">
              <SelectValue placeholder="Destacados" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Destacados</SelectItem>
              <SelectItem value="price-asc">Precio: menor a mayor</SelectItem>
              <SelectItem value="price-desc">Precio: mayor a menor</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-sc-border bg-sc-surface px-6 py-12 text-center">
          <p className="text-lg font-semibold text-sc-text">No hay productos</p>
          <p className="mt-2 text-sc-text-muted">
            {!marketplaceAvailable
              ? "El marketplace no está disponible porque Firebase no está configurado."
              : hasActiveFilters
                ? "Prueba otros filtros o términos de búsqueda."
                : "Aún no hay publicaciones disponibles en el catálogo."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {hasActiveFilters && (
              <Button variant="secondary" onClick={resetFilters}>
                Quitar filtros
              </Button>
            )}
            <Button asChild variant={hasActiveFilters ? "ghost" : "secondary"}>
              <Link href="/">Ir al inicio</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              seller={sellersById[listing.sellerId]}
              category={categoriesById[listing.categoryId]}
            />
          ))}
        </div>
      )}
    </div>
  );
}
