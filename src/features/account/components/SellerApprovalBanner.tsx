"use client";

import { useAuth } from "@/contexts/auth-context";
import { canSell } from "@/lib/auth/roles";
import { useSellerVerified } from "@/hooks/use-seller-verified";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";

export function SellerApprovalBanner() {
  const { user } = useAuth();
  const verified = useSellerVerified();

  if (!user || !isFirebaseConfigured() || !canSell(user)) return null;
  if (verified !== false) return null;

  return (
    <div className="border-b border-sc-yellow/30 bg-sc-yellow/10 px-4 py-3 text-sm text-sc-text">
      <p>
        <span className="font-medium">Aprobación de vendedor pendiente.</span> Puedes
        guardar borradores, pero un administrador debe aprobar tu cuenta antes de
        publicar y cobrar.
      </p>
    </div>
  );
}
