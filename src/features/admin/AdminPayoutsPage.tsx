"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import {
  AdminPageRestricted,
  useAdminPageAccess,
} from "@/features/admin/hooks/use-admin-page-access";
import { useAuth } from "@/contexts/auth-context";
import { reviewAdminPayout } from "@/lib/admin/client-api";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  ResponsiveCardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatFiatPrice } from "@/lib/format-price";
import type { SellerPayout } from "@/types/payment";

export function AdminPayoutsPage() {
  const [payouts, setPayouts] = useState<SellerPayout[]>([]);
  const { allowed } = useAdminPageAccess("payouts.view.any");
  const { hasPermission } = useAuth();
  const canApprove = hasPermission("payouts.approve");

  useEffect(() => {
    if (!isFirebaseConfigured() || !allowed) return;

    let cancelled = false;
    let unsub: (() => void) | undefined;

    void getDb().then((db) => {
      if (cancelled) return;
      const q = query(collection(db, "payouts"), where("status", "==", "pending"));
      unsub = onSnapshot(q, (snap) => {
        setPayouts(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as SellerPayout));
      });
    });

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [allowed]);

  if (!allowed) {
    return <AdminPageRestricted />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Retiros pendientes</h1>
      <div className="mt-8 space-y-3">
        {payouts.map((payout) => (
          <Card key={payout.id}>
            <ResponsiveCardHeader>
              <div>
                <CardTitle className="text-base">
                  {formatFiatPrice({
                    amount: payout.amount,
                    currency: payout.currency,
                  })}
                </CardTitle>
                <CardDescription>
                  {payout.sellerId} · {payout.method}
                </CardDescription>
              </div>
              {canApprove && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => void reviewAdminPayout(payout.id, "approve")}
                  >
                    Aprobar
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => void reviewAdminPayout(payout.id, "reject")}
                  >
                    Rechazar
                  </Button>
                </div>
              )}
            </ResponsiveCardHeader>
          </Card>
        ))}
        {payouts.length === 0 && (
          <p className="text-sc-text-muted">No hay retiros pendientes.</p>
        )}
      </div>
    </div>
  );
}
