import type { Metadata } from "next";

import { PermissionGate } from "@/features/auth/PermissionGate";
import { SellerApprovalBanner } from "@/features/account/components/SellerApprovalBanner";
import { requireSessionForPath } from "@/lib/auth/require-session";
import { privatePageMetadata } from "@/lib/seo/private";

export const metadata: Metadata = {
  ...privatePageMetadata,
  title: "Panel de vendedor",
};

export default async function SellerPanelLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireSessionForPath("/panel");

  return (
    <PermissionGate
      permission="marketplace.sell"
      title="Rol de vendedor requerido"
      description="Tu cuenta no tiene permiso para vender. Activa el rol de vendedor en preferencias de cuenta."
    >
      <SellerApprovalBanner />
      {children}
    </PermissionGate>
  );
}
