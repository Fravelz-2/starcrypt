"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import {
  AdminPageRestricted,
  useAdminPageAccess,
} from "@/features/admin/hooks/use-admin-page-access";
import { useAuth } from "@/contexts/auth-context";
import { DisputeDetailPage } from "@/features/disputes/DisputeDetailPage";
import { DisputeStatusBadge } from "@/features/disputes/DisputeStatusBadge";
import { resolveAdminDispute } from "@/lib/admin/client-api";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  ResponsiveCardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DISPUTE_REASON_LABELS, type Dispute } from "@/types/dispute";

export function AdminDisputesPage() {
  const { allowed } = useAdminPageAccess("escrows.view.any");
  const { hasPermission } = useAuth();
  const canResolve = hasPermission("escrows.resolve");
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured() || !allowed) return;

    let cancelled = false;
    let unsub: (() => void) | undefined;

    void getDb().then((db) => {
      if (cancelled) return;
      const q = query(
        collection(db, "disputes"),
        where("status", "in", ["opened", "negotiating", "agreed", "escalated"]),
      );
      unsub = onSnapshot(q, (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Dispute);
        items.sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
        setDisputes(items);
      });
    });

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [allowed]);

  async function handleResolve(
    disputeId: string,
    resolution: "refund_buyer" | "release_seller" | "partial_refund",
  ) {
    setBusy(true);
    try {
      let resolutionAmount: number | undefined;
      if (resolution === "partial_refund") {
        const raw = window.prompt("Monto del reembolso parcial (EUR):");
        const amount = raw ? parseFloat(raw) : NaN;
        if (!amount || amount <= 0) return;
        resolutionAmount = amount;
      }
      await resolveAdminDispute(disputeId, {
        resolution,
        resolutionAmount,
        staffNote: "Resolución aplicada por soporte.",
      });
      setSelectedId(null);
    } finally {
      setBusy(false);
    }
  }

  if (!allowed) return <AdminPageRestricted />;

  if (selectedId) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Button variant="ghost" className="mb-4" onClick={() => setSelectedId(null)}>
          ← Volver al listado
        </Button>
        <DisputeDetailPage disputeId={selectedId} />
        {canResolve && (
          <div className="mt-6 flex flex-wrap gap-2">
            <Button
              size="sm"
              disabled={busy}
              onClick={() => void handleResolve(selectedId, "release_seller")}
            >
              Liberar al vendedor
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={busy}
              onClick={() => void handleResolve(selectedId, "refund_buyer")}
            >
              Reembolsar comprador
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => void handleResolve(selectedId, "partial_refund")}
            >
              Reembolso parcial
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Disputas</h1>
      <p className="mt-2 text-sc-text-muted">
        {disputes.length} disputas activas · chat entre comprador y vendedor
      </p>

      <div className="mt-8 space-y-3">
        {disputes.map((dispute) => (
          <Card key={dispute.id}>
            <ResponsiveCardHeader>
              <div>
                <CardTitle className="text-base">{dispute.listingTitle}</CardTitle>
                <CardDescription>
                  Orden {dispute.orderId} · {DISPUTE_REASON_LABELS[dispute.reason]}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <DisputeStatusBadge status={dispute.status} />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedId(dispute.id)}
                >
                  Ver chat
                </Button>
                {canResolve && dispute.status === "escalated" && (
                  <>
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => void handleResolve(dispute.id, "release_seller")}
                    >
                      Liberar
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busy}
                      onClick={() => void handleResolve(dispute.id, "refund_buyer")}
                    >
                      Reembolsar
                    </Button>
                  </>
                )}
              </div>
            </ResponsiveCardHeader>
          </Card>
        ))}
        {disputes.length === 0 && (
          <p className="text-sc-text-muted">No hay disputas abiertas.</p>
        )}
      </div>
    </div>
  );
}
