"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";

import {
  AdminPageRestricted,
  useAdminPageAccess,
} from "@/features/admin/hooks/use-admin-page-access";
import { useAuth } from "@/contexts/auth-context";
import {
  resolveContentReport,
  resolveDataDeletionRequest,
} from "@/lib/admin/client-api";
import { getDb } from "@/lib/firebase/client";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type ContentReport = {
  id: string;
  listingTitle: string;
  listingSlug: string;
  reason: string;
  details: string;
  status: string;
  createdAt: string;
};

type DeletionRequest = {
  id: string;
  email: string;
  reason: string;
  status: string;
  createdAt: string;
};

export function AdminReportsPage() {
  const { allowed } = useAdminPageAccess("reports.view");
  const { hasPermission } = useAuth();
  const canResolveReports = hasPermission("reports.resolve");
  const canManageDeletions = hasPermission("users.manage");
  const [reports, setReports] = useState<ContentReport[]>([]);
  const [deletions, setDeletions] = useState<DeletionRequest[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured() || !allowed) return;

    let cancelled = false;
    let unsubReports: (() => void) | undefined;
    let unsubDeletions: (() => void) | undefined;

    void getDb().then((db) => {
      if (cancelled) return;
      unsubReports = onSnapshot(
        query(collection(db, "content_reports"), where("status", "==", "pending")),
        (snap) => {
          setReports(
            snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ContentReport),
          );
        },
      );
      unsubDeletions = onSnapshot(
        query(
          collection(db, "data_deletion_requests"),
          where("status", "==", "pending"),
        ),
        (snap) => {
          setDeletions(
            snap.docs.map((d) => ({ id: d.id, ...d.data() }) as DeletionRequest),
          );
        },
      );
    });

    return () => {
      cancelled = true;
      unsubReports?.();
      unsubDeletions?.();
    };
  }, [allowed]);

  async function handleResolveReport(
    reportId: string,
    status: "resolved" | "dismissed",
  ) {
    setBusyId(reportId);
    try {
      await resolveContentReport(reportId, status);
    } finally {
      setBusyId(null);
    }
  }

  async function handleResolveDeletion(
    requestId: string,
    status: "completed" | "dismissed",
  ) {
    setBusyId(requestId);
    try {
      await resolveDataDeletionRequest(requestId, status);
    } finally {
      setBusyId(null);
    }
  }

  if (!allowed) return <AdminPageRestricted />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Denuncias y privacidad</h1>
      <p className="mt-2 text-sc-text-muted">
        Cola de contenido denunciado y solicitudes de borrado de datos.
      </p>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-sc-text">
          Denuncias de publicaciones
        </h2>
        <div className="mt-4 space-y-3">
          {reports.map((report) => (
            <Card key={report.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="text-base">{report.listingTitle}</CardTitle>
                  <Badge variant="secondary">{report.reason}</Badge>
                </div>
                <CardDescription>
                  /producto/{report.listingSlug} · {report.createdAt}
                </CardDescription>
                <p className="text-sm text-sc-text-muted">{report.details}</p>
                {canResolveReports && (
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      disabled={busyId === report.id}
                      onClick={() => void handleResolveReport(report.id, "resolved")}
                    >
                      Marcar resuelta
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busyId === report.id}
                      onClick={() => void handleResolveReport(report.id, "dismissed")}
                    >
                      Descartar
                    </Button>
                  </div>
                )}
              </CardHeader>
            </Card>
          ))}
          {reports.length === 0 && (
            <p className="text-sc-text-muted">No hay denuncias pendientes.</p>
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-sc-text">Solicitudes de borrado</h2>
        <div className="mt-4 space-y-3">
          {deletions.map((request) => (
            <Card key={request.id}>
              <CardHeader>
                <CardTitle className="text-base">{request.email}</CardTitle>
                <CardDescription>{request.createdAt}</CardDescription>
                {request.reason && (
                  <p className="text-sm text-sc-text-muted">{request.reason}</p>
                )}
                {canManageDeletions && (
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      disabled={busyId === request.id}
                      onClick={() =>
                        void handleResolveDeletion(request.id, "completed")
                      }
                    >
                      Completar
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busyId === request.id}
                      onClick={() =>
                        void handleResolveDeletion(request.id, "dismissed")
                      }
                    >
                      Descartar
                    </Button>
                  </div>
                )}
              </CardHeader>
            </Card>
          ))}
          {deletions.length === 0 && (
            <p className="text-sc-text-muted">
              No hay solicitudes de borrado pendientes.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
