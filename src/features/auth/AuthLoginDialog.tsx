"use client";

import { Suspense, useCallback, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { AuthDialogContent } from "@/features/auth/AuthDialogContent";
import { useAuth } from "@/contexts/auth-context";
import { sanitizeNextPath } from "@/lib/auth/next-path";
import { Dialog, DialogContent } from "@/components/ui/dialog";

function AuthLoginDialogInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, isLoading } = useAuth();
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
    if (loginRequested && user && !isLoading) {
      navigateAfterAuth();
    }
  }, [loginRequested, user, isLoading, navigateAfterAuth]);

  if (!loginRequested) return null;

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
