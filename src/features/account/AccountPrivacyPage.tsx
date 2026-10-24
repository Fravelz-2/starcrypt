"use client";

import { useState } from "react";
import Link from "next/link";

import { useAuth } from "@/contexts/auth-context";
import { requestDataDeletion } from "@/lib/legal/client-api";
import { LEGAL_CONTACT_EMAIL } from "@/lib/legal/constants";
import { focusInput } from "@/lib/focus-ring";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export function AccountPrivacyPage() {
  const { user, isLoading } = useAuth();
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (isLoading) {
    return <p className="text-sm text-sc-text-muted">Cargando…</p>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-sc-text">Privacidad y datos</h1>
        <p className="mt-2 text-sc-text-muted">
          Inicia sesión para gestionar tus datos.
        </p>
        <Button asChild className="mt-6">
          <Link href="/cuenta?login=1">Iniciar sesión</Link>
        </Button>
      </div>
    );
  }

  async function handleDeletionRequest() {
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      await requestDataDeletion(reason.trim() || undefined);
      setMessage(
        "Solicitud registrada. Procesaremos el borrado en un plazo máximo de 30 días. " +
          "Conservaremos datos exigidos por ley (pedidos y facturación).",
      );
      setReason("");
    } catch {
      setError("No se pudo enviar la solicitud. Escríbenos a " + LEGAL_CONTACT_EMAIL);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-sc-text">Privacidad y datos</h1>
      <p className="mt-2 text-sc-text-muted">Gestiona tus derechos conforme al RGPD.</p>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-lg">Solicitar borrado de cuenta</CardTitle>
          <CardDescription>
            Cuenta asociada: {user?.email}. Al confirmar, nuestro equipo revisará
            pedidos pendientes antes de eliminar tu perfil.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label id="deletion-reason-label" htmlFor="deletion-reason">
              Motivo (opcional)
            </Label>
            <textarea
              id="deletion-reason"
              aria-labelledby="deletion-reason-label"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Indica si hay algo que debamos tener en cuenta..."
              className={[
                "flex w-full rounded-lg border border-sc-border bg-sc-bg px-3 py-2",
                "text-sm text-sc-text placeholder:text-sc-text-muted",
                focusInput,
              ].join(" ")}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-sc-negative">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="text-sm text-sc-positive">
              {message}
            </p>
          )}
          <Button
            type="button"
            variant="destructive"
            disabled={submitting}
            onClick={() => void handleDeletionRequest()}
          >
            Solicitar eliminación de mis datos
          </Button>
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-lg">Aprobación de vendedores</CardTitle>
          <CardDescription>
            Si vendes en Starcrypt, un administrador revisa manualmente tu perfil de
            vendedor antes de que puedas publicar y cobrar.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-sc-text-muted">
          <p>
            <strong className="text-sc-text">Finalidad:</strong> confirmar que cumples
            los requisitos del marketplace y reducir fraude.
          </p>
          <p>
            <strong className="text-sc-text">Base legal (UE):</strong> ejecución del
            contrato de vendedor e interés legítimo en seguridad del marketplace.
          </p>
          <p className="border-t border-sc-border pt-4">
            <strong className="text-sc-text">Seller approval — EN:</strong> Starcrypt
            admins manually review seller accounts before publishing and payouts are
            enabled. Contact us for GDPR requests at {LEGAL_CONTACT_EMAIL}.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
