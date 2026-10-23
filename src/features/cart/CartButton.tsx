"use client";

import Link from "next/link";
import { ShoppingCartIcon } from "lucide-react";

import { useCart } from "@/contexts/cart-context";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

export function CartButton() {
  const { count } = useCart();

  return (
    <Button variant="ghost" size="icon" asChild className="relative">
      <Link
        href="/carrito"
        aria-label={`Carrito${count ? `, ${count} artículos` : ""}`}
      >
        <ShoppingCartIcon className="size-5" />
        {count > 0 && (
          <span
            className={cn(
              "absolute -top-1 -right-1 flex size-4 items-center justify-center",
              "rounded-full bg-sc-yellow text-[10px] font-bold text-sc-bg",
            )}
          >
            {count > 9 ? "9+" : count}
          </span>
        )}
      </Link>
    </Button>
  );
}
