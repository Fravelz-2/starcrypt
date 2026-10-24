import Link from "next/link";
import {
  ArrowRightIcon,
  CoinsIcon,
  CreditCardIcon,
  LayoutDashboardIcon,
} from "lucide-react";

import { MarketplaceScopeNote } from "@/features/payments/MarketplaceScopeNote";

import { ListingCard } from "@/features/listings/components/ListingCard";
import { CategoryIcon } from "@/features/listings/components/CategoryIcon";
import { ProductSearchInput } from "@/features/listings/components/ProductSearchInput";
import {
  getBrowsableListings,
  getCategories,
  getSellers,
} from "@/lib/marketplace/queries";
import { getHomeFeaturedListings } from "@/lib/marketplace/featured-listings";
import { indexById } from "@/lib/marketplace/lookups";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { cn } from "@/lib/cn";
import { OrganizationJsonLd } from "@/features/home/OrganizationJsonLd";
import { Button } from "@/components/ui/button";

export async function HomePage() {
  const marketplaceAvailable = isFirebaseConfigured();
  const [categories, listings, sellers] = await Promise.all([
    getCategories(),
    getBrowsableListings(),
    getSellers(),
  ]);
  const { listings: featured, usingFallback } = getHomeFeaturedListings(listings);
  const sellersById = indexById(sellers);
  const categoriesById = indexById(categories);

  return (
    <div>
      <OrganizationJsonLd />
      <section className="border-b border-sc-border bg-sc-bg-elevated">
        <div
          className={cn(
            "mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6",
            "lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24",
          )}
        >
          <div>
            <p className="text-sm font-medium text-sc-yellow-text">
              Marketplace para compradores
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-sc-text sm:text-5xl lg:text-6xl">
              Marketplace con paneles, Mercado Pago y dinero virtual
            </h1>
            <p className="mt-4 max-w-lg text-lg text-sc-text-muted">
              Comprador, vendedor y admin sobre el mismo catálogo. Mercado Pago está
              armado para cobrar de verdad. El dinero virtual se asigna y mueve pedidos
              y stock según el estado.
            </p>
            <div className="mt-8 flex max-w-md flex-col gap-2 sm:flex-row">
              <ProductSearchInput
                id="home-search"
                className="flex-1"
                inputClassName="w-full"
              />
              <Button asChild>
                <Link href="/explorar">Buscar</Link>
              </Button>
            </div>
            <div className="mt-6 flex flex-wrap gap-4">
              <Button asChild size="lg">
                <Link href="/explorar">Explorar productos</Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/explorar?destacados=1">Ver ofertas</Link>
              </Button>
            </div>
            <div className="mt-6 max-w-lg">
              <MarketplaceScopeNote />
            </div>
            <p className="mt-6 text-sm text-sc-text-muted">
              ¿Quieres vender?{" "}
              <Link
                href="/vendedores"
                className="font-medium text-sc-yellow-text hover:underline"
              >
                Ir al centro de vendedores →
              </Link>
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-lg border border-sc-border bg-sc-surface p-5">
              <CreditCardIcon className="size-8 text-sc-yellow-text" />
              <p className="mt-3 font-semibold text-sc-text">Mercado Pago</p>
              <p className="mt-1 text-sm text-sc-text-muted">
                Preferencia, webhook y pedido. Cobra cuando existan las llaves.
              </p>
            </div>
            <div className="rounded-lg border border-sc-border bg-sc-surface p-5">
              <CoinsIcon className="size-8 text-sc-yellow-text" />
              <p className="mt-3 font-semibold text-sc-text">Dinero virtual</p>
              <p className="mt-1 text-sm text-sc-text-muted">
                Se asigna, no se compra. El pedido y el stock cambian de estado.
              </p>
            </div>
            <div className="rounded-lg border border-sc-border bg-sc-surface p-5">
              <LayoutDashboardIcon className="mb-3 size-8 text-sc-yellow-text" />
              {marketplaceAvailable ? (
                <>
                  <p className="text-3xl font-bold text-sc-yellow-text">
                    {listings.length}+
                  </p>
                  <p className="mt-1 font-semibold text-sc-text">Productos activos</p>
                  <p className="text-sm text-sc-text-muted">
                    Catálogo actualizado en tiempo real.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold text-sc-text">Sin catálogo en vivo</p>
                  <p className="mt-1 text-sm text-sc-text-muted">
                    Configura Firebase para ver publicaciones reales.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-sc-text">Categorías</h2>
          <Link
            href="/explorar"
            className="flex items-center gap-1 text-sm font-medium text-sc-yellow-text hover:underline"
          >
            Ver todas <ArrowRightIcon className="size-4" />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/explorar?categoria=${cat.slug}`}
              className={cn(
                "flex flex-col items-center gap-2 rounded-lg border border-sc-border",
                "bg-sc-surface p-4 text-center transition-colors hover:border-sc-yellow/40",
              )}
            >
              <CategoryIcon icon={cat.icon} className="size-8 text-sc-yellow-text" />
              <span className="text-sm font-medium text-sc-text">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-sc-border bg-sc-bg-elevated">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-sc-text">Destacados</h2>
          <p className="mt-2 text-sc-text-muted">
            {usingFallback
              ? "Publicaciones recientes del catálogo. Pagar con dinero virtual baja el stock y marca el pedido como pagado."
              : "Los productos más populares esta semana. Pagar con dinero virtual baja el stock y marca el pedido como pagado."}
          </p>
          {featured.length === 0 ? (
            <div className="mt-8 rounded-lg border border-sc-border bg-sc-surface px-6 py-10 text-center">
              <p className="font-semibold text-sc-text">Sin productos destacados</p>
              <p className="mt-2 text-sm text-sc-text-muted">
                {marketplaceAvailable
                  ? "Aún no hay publicaciones activas en el catálogo."
                  : "El marketplace no está activo en este entorno."}
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((listing) => (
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
      </section>
    </div>
  );
}
