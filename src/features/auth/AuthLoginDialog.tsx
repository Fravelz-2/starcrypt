"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { AuthDialogContent } from "@/features/auth/AuthDialogContent";
import { useAuth } from "@/contexts/auth-context";
import { sanitizeNextPath } from "@/lib/auth/next-path";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function AuthLoginDialogInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, isLoading, serverSessionReady, refreshServerSession } = useAuth();
  const [retrying, setRetrying] = useState(false);
  const loginRequested = searchParams.get("login") === "1";
  const safeNextPath = sanitizeNextPath(searchParams.get("next"));

  const clearLoginParams = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("login");
    params.delete("next");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }, [pathname, router, searchParams]);

  const navigateAfterAuth = useCallback(() => {
    if (safeNextPath) {
      router.replace(safeNextPath);
      return;
    }
    clearLoginParams();
  }, [clearLoginParams, router, safeNextPath]);

  useEffect(() => {
    if (loginRequested && user && !isLoading && serverSessionReady) {
      navigateAfterAuth();
    }
  }, [loginRequested, user, isLoading, serverSessionReady, navigateAfterAuth]);

  if (!loginRequested) return null;

  if (isLoading) {
    return (
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Comprobando sesión</DialogTitle>
            <DialogDescription>Un momento…</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
  }

  if (user && serverSessionReady) {
    return (
      <Dialog open>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Entrando</DialogTitle>
            <DialogDescription>
              Tu cuenta ya está abierta. Abriendo la sección…
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    );
  }

  if (user) {
    return (
      <Dialog open onOpenChange={(nextOpen) => !nextOpen && clearLoginParams()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sesión no confirmada</DialogTitle>
            <DialogDescription>
              {user.email} sigue abierta en este navegador, pero el servidor no
              reconoció la sesión. Reintenta para continuar sin volver a ingresar.
            </DialogDescription>
          </DialogHeader>
          <Button
            type="button"
            disabled={retrying}
            onClick={() => {
              setRetrying(true);
              void refreshServerSession().finally(() => setRetrying(false));
            }}
          >
            {retrying ? "Reintentando…" : "Reintentar"}
          </Button>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen) clearLoginParams();
      }}
    >
      <DialogContent>
        <AuthDialogContent onSuccess={navigateAfterAuth} />
      </DialogContent>
    </Dialog>
  );
}

export function AuthLoginDialog() {
  return (
    <Suspense fallback={null}>
      <AuthLoginDialogInner />
    </Suspense>
  );
}
