"use client";

import Link from "next/link";

import { cn } from "@/lib/cn";

const baseLinks = [
  { href: "/explorar", label: "Explorar" },
  { href: "/vendedores", label: "Vender" },
] as const;

type BuyerPrimaryNavProps = {
  className?: string;
  linkClassName?: string;
};

export function BuyerPrimaryNav({ className, linkClassName }: BuyerPrimaryNavProps) {
  return (
    <>
      {baseLinks.map((link) => (
        <Link key={link.href} href={link.href} className={cn(linkClassName, className)}>
          {link.label}
        </Link>
      ))}
    </>
  );
}
