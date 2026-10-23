"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { useCookieConsent } from "@/contexts/cookie-consent-context";
import { Button } from "@/components/ui/button";

export function CookieConsentBanner() {
  const { showBanner, acceptAnalytics, rejectAnalytics } = useCookieConsent();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (showBanner && !dialog.open) {
      dialog.showModal();
      return;
    }
    if (!showBanner && dialog.open) {
      dialog.close();
    }
  }, [showBanner]);

  if (!showBanner) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cookie-banner-title"
      aria-describedby="cookie-banner-desc"
      className={[
        "fixed inset-x-0 bottom-0 z-50 border-t border-sc-border",
        "m-0 w-full max-w-none bg-sc-bg-elevated p-4 shadow-lg backdrop:bg-sc-bg/70 sm:p-6",
      ].join(" ")}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <p id="cookie-banner-title" className="font-semibold text-sc-text">
            Cookies y privacidad
          </p>
          <p id="cookie-banner-desc" className="mt-1 text-sm text-sc-text-muted">
            Usamos cookies necesarias para la sesión y el carrito. Con tu permiso,
            activamos analítica (Vercel y Firebase) para mejorar la plataforma.{" "}
            <Link href="/cookies" className="text-sc-yellow-text hover:underline">
              Más información
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={rejectAnalytics}>
            Rechazar
          </Button>
          <Button type="button" size="sm" onClick={acceptAnalytics}>
            Aceptar analítica
          </Button>
        </div>
      </div>
    </dialog>
  );
}
