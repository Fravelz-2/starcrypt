"use client";

import Link from "next/link";
import { PackageIcon, PlusCircleIcon, TrendingUpIcon, WalletIcon } from "lucide-react";

import { useAuth } from "@/contexts/auth-context";
import { useUserListings } from "@/contexts/listings-context";
import { useOrders } from "@/contexts/orders-context";
import { resolveUserSellerId } from "@/lib/marketplace/resolve-user-seller-id";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatFiatPrice } from "@/lib/format-price";

const quickLinks = [
  {
    href: "/vender",
    icon: PlusCircleIcon,
    title: "Publicar producto",
    description: "Crea un nuevo listing con precio fiat o crypto.",
  },
  {
    href: "/panel/publicaciones",
    icon: PackageIcon,
    title: "Mis publicaciones",
    description: "Edita, pausa o elimina tus listings activos.",
  },
  {
    href: "/panel/ventas",
    icon: TrendingUpIcon,
    title: "Ventas",
    description: "Revisa pedidos, envíos y estado de escrow.",
  },
  {
    href: "/panel/cobros",
    icon: WalletIcon,
    title: "Cobros",
    description: "Retira ganancias en fiat o stablecoins.",
  },
];

export function SellerPanelPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { getListingsBySellerId } = useUserListings();
  const { getSellerOrders } = useOrders();

  const sellerId = user ? resolveUserSellerId(user) : undefined;
  const listings = sellerId ? getListingsBySellerId(sellerId) : [];
  const orders = sellerId ? getSellerOrders(sellerId) : [];
  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.amountFiat * o.quantity, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-sc-text">Panel de vendedor</h1>
          <p className="mt-2 text-sc-text-muted">
            {authLoading
              ? "Comprobando sesión…"
              : user
                ? `Bienvenido, ${user.name}. Gestiona tu negocio aquí.`
                : "Inicia sesión para ver métricas de tu tienda."}
          </p>
        </div>
        <Button asChild>
          <Link href="/vender">Nueva publicación</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Listings activos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-sc-yellow-text">
              {user ? listings.length : "—"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Ventas del mes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-sc-positive">
              {user ? formatFiatPrice({ amount: revenue, currency: "EUR" }) : "—"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Pedidos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-sc-text">
              {user ? orders.length : "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href}>
            <Card className="h-full transition-colors hover:border-sc-yellow/40">
              <CardHeader>
                <link.icon className="size-6 text-sc-yellow-text" />
                <CardTitle className="text-lg">{link.title}</CardTitle>
                <CardDescription>{link.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
