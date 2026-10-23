"use client";

import Link from "next/link";
import { HelpCircleIcon } from "lucide-react";

import { BuyerAccountMenu } from "@/components/layout/BuyerAccountMenu";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";

export function SellerHeaderActions() {
  const { user, isLoading } = useAuth();
  const showGuestCtas = !isLoading && !user;

  return (
    <>
      <BuyerAccountMenu variant="seller" />
      <Button variant="ghost" size="icon" asChild className="hidden sm:inline-flex">
        <Link href="/vendedores#faq" aria-label="Ayuda">
          <HelpCircleIcon className="size-5" />
        </Link>
      </Button>
      <Button
        variant="ghost"
        asChild
        className="hidden text-sc-text-muted md:inline-flex"
      >
        <Link href="/">Ir a comprar</Link>
      </Button>
      {showGuestCtas && (
        <Button asChild>
          <Link href="/vender">Empezar a vender</Link>
        </Button>
      )}
    </>
  );
}
