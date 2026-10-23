"use client";

import { useReducer } from "react";
import { FirebaseError } from "firebase/app";

import { useAuth } from "@/contexts/auth-context";
import { authFormReducer, initialAuthFormState } from "@/features/auth/auth-form-state";
import { AuthEmailFields } from "@/features/auth/AuthEmailFields";
import { GoogleIcon } from "@/features/auth/GoogleIcon";
import { mapFirebaseAuthError } from "@/features/auth/map-firebase-auth-error";
import { LegalAcceptanceFields } from "@/features/legal/components/LegalAcceptanceFields";
import { isLegalAcceptanceComplete } from "@/features/legal/legal-acceptance";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { cn } from "@/lib/cn";
import { trackEvent } from "@/lib/analytics/events";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

type AuthDialogContentProps = {
  onSuccess: () => void;
};

export function AuthDialogContent({ onSuccess }: AuthDialogContentProps) {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const [form, dispatch] = useReducer(authFormReducer, initialAuthFormState);
  const {
    email,
    password,
    name,
    signupRole,
    authTab,
    submitting,
    acceptedTerms,
    acceptedAge,
  } = form;

  const patch = (patch: Partial<typeof form>) => dispatch({ type: "patch", patch });

  function requireRegisterLegalAcceptance(): boolean {
    if (authTab !== "register") return true;
    if (isLegalAcceptanceComplete(acceptedTerms, acceptedAge)) return true;
    patch({
      error: "Debes aceptar los términos y confirmar que eres mayor de 18 años.",
    });
    return false;
  }

  async function handleSignIn() {
    patch({ submitting: true, error: null });
    try {
      await signIn(email.trim(), password);
      trackEvent("sign_in");
      onSuccess();
    } catch (err) {
      patch({
        error: mapFirebaseAuthError(
          err,
          "No se pudo iniciar sesión. Revisa tus credenciales.",
        ),
      });
    } finally {
      patch({ submitting: false });
    }
  }

  async function handleSignUp() {
    if (!requireRegisterLegalAcceptance()) return;
    patch({ submitting: true, error: null });
    try {
      await signUp(email.trim(), password, name.trim() || undefined, signupRole);
      trackEvent("sign_up");
      onSuccess();
    } catch (err) {
      patch({
        error: mapFirebaseAuthError(
          err,
          "No se pudo crear la cuenta. Inténtalo de nuevo.",
        ),
      });
    } finally {
      patch({ submitting: false });
    }
  }

  async function handleGoogleSignIn() {
    if (authTab === "register" && !requireRegisterLegalAcceptance()) return;
    patch({ submitting: true, error: null });
    try {
      const { isNewUser } = await signInWithGoogle(
        authTab === "register" ? signupRole : undefined,
      );
      trackEvent(isNewUser ? "sign_up" : "sign_in", { method: "google" });
      onSuccess();
    } catch (err) {
      if (err instanceof FirebaseError && err.code === "auth/popup-closed-by-user")
        return;
      patch({
        error: mapFirebaseAuthError(
          err,
          "No se pudo ingresar con Google. Inténtalo de nuevo.",
        ),
      });
    } finally {
      patch({ submitting: false });
    }
  }

  if (!isFirebaseConfigured()) {
    return (
      <>
        <DialogHeader>
          <DialogTitle>Ingresar a Starcrypt</DialogTitle>
          <DialogDescription>
            Autenticación no disponible. Configura las variables{" "}
            <code className="text-xs">NEXT_PUBLIC_FIREBASE_*</code> en el entorno.
          </DialogDescription>
        </DialogHeader>
        <p
          role="status"
          className={[
            "rounded-lg border border-sc-yellow/30 bg-sc-yellow/10",
            "px-4 py-3 text-sm text-sc-yellow-text",
          ].join(" ")}
        >
          Sin Firebase no hay sesiones ni checkout. Revisa el README para configurar el
          proyecto.
        </p>
      </>
    );
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Ingresar a Starcrypt</DialogTitle>
        <DialogDescription>
          Ingresa con Google o crea una cuenta con email y contraseña.
        </DialogDescription>
      </DialogHeader>

      <div className="grid gap-4">
        {authTab === "register" && (
          <LegalAcceptanceFields
            acceptedTerms={acceptedTerms}
            acceptedAge={acceptedAge}
            onAcceptedTermsChange={(value) => patch({ acceptedTerms: value })}
            onAcceptedAgeChange={(value) => patch({ acceptedAge: value })}
            disabled={submitting}
          />
        )}
        <Button
          type="button"
          variant="outline"
          onClick={handleGoogleSignIn}
          disabled={submitting}
          className="w-full gap-2"
        >
          <GoogleIcon className="size-4" />
          Continuar con Google
        </Button>

        <div className="relative">
          <Separator />
          <span
            className={cn(
              "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
              "bg-sc-surface px-2 text-xs text-sc-text-muted",
            )}
          >
            o con email
          </span>
        </div>

        <AuthEmailFields
          form={form}
          onPatch={patch}
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
        />
      </div>
    </>
  );
}
