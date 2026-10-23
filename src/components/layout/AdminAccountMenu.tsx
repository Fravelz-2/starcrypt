"use client";

import Link from "next/link";
import {
  ChevronDownIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PackageIcon,
  SettingsIcon,
  ShoppingBagIcon,
  StoreIcon,
} from "lucide-react";

import { useAuth } from "@/contexts/auth-context";
import { resolveUserAvatarUrl } from "@/lib/auth/user-avatar";
import { canBuy, canSell } from "@/lib/auth/roles";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AdminAccountMenu() {
  const { user, signOut, isLoading, hasPermission, permissionsLoaded } = useAuth();

  if (isLoading || !user) {
    return (
      <Button variant="ghost" disabled className="opacity-60">
        <span className="hidden sm:inline">Cargando...</span>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            "gap-1.5 px-2 text-sc-text-muted hover:text-sc-text",
            "data-[state=open]:bg-sc-surface data-[state=open]:text-sc-text",
          )}
          aria-label={`Menú de cuenta de ${user.name}`}
        >
          <UserAvatar name={user.name} src={resolveUserAvatarUrl(user)} size="sm" />
          <span className="max-w-[7rem] truncate">{user.name}</span>
          <ChevronDownIcon className="size-4 shrink-0 opacity-70" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-medium text-sc-text">{user.name}</p>
          <p className="truncate text-xs text-sc-text-muted">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/cuenta">
            <SettingsIcon className="size-4 text-sc-yellow-text" />
            Mi cuenta
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/">
            <StoreIcon className="size-4 text-sc-yellow-text" />
            Marketplace
          </Link>
        </DropdownMenuItem>
        {(hasPermission("marketplace.buy") || (!permissionsLoaded && canBuy(user))) && (
          <DropdownMenuItem asChild>
            <Link href="/cuenta/comprador">
              <ShoppingBagIcon className="size-4 text-sc-yellow-text" />
              Mis compras
            </Link>
          </DropdownMenuItem>
        )}
        {(hasPermission("marketplace.sell") ||
          (!permissionsLoaded && canSell(user))) && (
          <>
            <DropdownMenuItem asChild>
              <Link href="/panel">
                <LayoutDashboardIcon className="size-4 text-sc-yellow-text" />
                Panel de vendedor
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/panel/publicaciones">
                <PackageIcon className="size-4 text-sc-yellow-text" />
                Mis publicaciones
              </Link>
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-sc-negative focus:text-sc-negative"
          onClick={() => void signOut()}
        >
          <LogOutIcon className="size-4" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
