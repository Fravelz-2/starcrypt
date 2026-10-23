"use client";

import { useState } from "react";
import Link from "next/link";

import { useAuth } from "@/contexts/auth-context";
import { LegalAcceptanceFields } from "@/features/legal/components/LegalAcceptanceFields";
import { isLegalAcceptanceComplete } from "@/features/legal/legal-acceptance";
import { recordLegalAcceptance } from "@/lib/legal/client-api";
import { userNeedsTermsAcceptance } from "@/lib/legal/terms-acceptance";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type CheckoutLegalGateProps = {
  children: React.ReactNode;
};

export function CheckoutLegalGate({ children }: CheckoutLegalGateProps) {
  const { user, refreshProfile } = useAuth();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedAge, setAcceptedAge] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const needsAcceptance = userNeedsTermsAcceptance(user);
  const canProceed =
    !needsAcceptance ||
    confirmed ||
    isLegalAcceptanceComplete(acceptedTerms, acceptedAge);

  async function handleConfirmLegal() {
    if (!isLegalAcceptanceComplete(acceptedTerms, acceptedAge)) {
      setError("Debes aceptar los términos y confirmar que eres mayor de 18 años.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      if (needsAcceptance) {
        await recordLegalAcceptance();
        await refreshProfile();
      }
      setConfirmed(true);
      // Move focus to payment region after unlock.
      queueMicrotask(() => {
        document.getElementById("checkout-payment")?.focus();
      });
    } catch {
      setError("No se pudo confirmar la aceptación. Inténtalo de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base" id="checkout-legal-heading">
            Información legal
          </CardTitle>
        </CardHeader>
        <CardContent
          className="grid gap-4 text-sm text-sc-text-muted"
          aria-labelledby="checkout-legal-heading"
        >
          <p>
            Compras en un marketplace C2C: el contrato es entre tú y el vendedor.
            Consulta{" "}
            <Link href="/reembolsos" className="text-sc-yellow-text hover:underline">
              reembolsos y disputas
            </Link>{" "}
            antes de pagar.
          </p>
          {needsAcceptance && !confirmed ? (
            <>
              <LegalAcceptanceFields
                acceptedTerms={acceptedTerms}
                acceptedAge={acceptedAge}
                onAcceptedTermsChange={setAcceptedTerms}
                onAcceptedAgeChange={setAcceptedAge}
                disabled={submitting}
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="w-fit"
                disabled={
                  submitting || !isLegalAcceptanceComplete(acceptedTerms, acceptedAge)
                }
                onClick={() => void handleConfirmLegal()}
              >
                Confirmar y continuar
              </Button>
            </>
          ) : (
            <p className="text-xs text-sc-text-muted" role="status">
              Términos aceptados. Puedes proceder al pago.
            </p>
          )}
          {error && (
            <p
              id="checkout-legal-error"
              role="alert"
              aria-live="assertive"
              aria-atomic="true"
              className="text-sm text-sc-negative"
            >
              {error}
            </p>
          )}
        </CardContent>
      </Card>
      <div
        id="checkout-payment"
        tabIndex={canProceed ? -1 : undefined}
        className={canProceed ? "outline-none" : "opacity-50"}
        // Prevent interacting with payment until legal gate passes (a11y-safe vs aria-hidden).
        {...(!canProceed ? { inert: true } : {})}
      >
        {children}
      </div>
    </div>
  );
}
