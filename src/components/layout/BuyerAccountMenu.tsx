"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDownIcon,
  LayoutDashboardIcon,
  LogInIcon,
  LogOutIcon,
  PackageIcon,
  SettingsIcon,
  ShoppingBagIcon,
  StoreIcon,
} from "lucide-react";

import { useAuth } from "@/contexts/auth-context";
import { AuthDialogContent } from "@/features/auth/AuthDialogContent";
import { resolveUserAvatarUrl } from "@/lib/auth/user-avatar";
import { canBuy, canSell } from "@/lib/auth/roles";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type BuyerAccountMenuProps = {
  variant?: "buyer" | "seller";
};

export function BuyerAccountMenu({ variant = "buyer" }: BuyerAccountMenuProps) {
  const { user, signOut, isLoading, hasPermission, permissionsLoaded } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);

  if (isLoading) {
    return (
      <Button variant="ghost" disabled className="opacity-60">
        <span className="hidden sm:inline">Cargando...</span>
      </Button>
    );
  }

  if (!user) {
    if (variant === "seller") {
      return (
        <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" className="gap-2 text-sc-text-muted">
              <LogInIcon className="size-4" />
              <span className="hidden sm:inline">Ingresar</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <AuthDialogContent onSuccess={() => setLoginOpen(false)} />
          </DialogContent>
        </Dialog>
      );
    }

    return (
      <div className="flex items-center gap-1">
        <Button variant="ghost" asChild className="hidden sm:inline-flex">
          <Link href="/vendedores">Vender</Link>
        </Button>
        <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
          <DialogTrigger asChild>
            <Button
              className="size-11 gap-2 sm:h-10 sm:w-auto sm:px-4"
              aria-label="Ingresar"
            >
              <LogInIcon className="size-4" />
              <span className="hidden sm:inline">Ingresar</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <AuthDialogContent onSuccess={() => setLoginOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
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
              <Link href="/vendedores">
                <StoreIcon className="size-4 text-sc-yellow-text" />
                Vender
              </Link>
            </DropdownMenuItem>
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
        {hasPermission("admin.access") && (
          <DropdownMenuItem asChild>
            <Link href="/admin">Admin</Link>
          </DropdownMenuItem>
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
