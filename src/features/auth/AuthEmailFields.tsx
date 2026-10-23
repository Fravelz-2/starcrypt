"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RolePreferencePicker } from "@/features/auth/RolePreferencePicker";
import { LegalAcceptanceFields } from "@/features/legal/components/LegalAcceptanceFields";
import { isLegalAcceptanceComplete } from "@/features/legal/legal-acceptance";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AuthFormState } from "@/features/auth/auth-form-state";
import type { SignupRolePreference } from "@/lib/auth/roles";

const AUTH_ERROR_ID = "auth-form-error";

type AuthEmailFieldsProps = {
  form: AuthFormState;
  onPatch: (patch: Partial<AuthFormState>) => void;
  onSignIn: () => void;
  onSignUp: () => void;
};

export function AuthEmailFields({
  form,
  onPatch,
  onSignIn,
  onSignUp,
}: AuthEmailFieldsProps) {
  const {
    email,
    password,
    name,
    signupRole,
    authTab,
    error,
    submitting,
    acceptedTerms,
    acceptedAge,
  } = form;
  const hasError = Boolean(error);
  const registerLegalOk = isLegalAcceptanceComplete(acceptedTerms, acceptedAge);

  return (
    <Tabs value={authTab} onValueChange={(value) => onPatch({ authTab: value })}>
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="login">Ingresar</TabsTrigger>
        <TabsTrigger value="register">Registrarse</TabsTrigger>
      </TabsList>
      <TabsContent value="login" className="grid gap-4 pt-4">
        <EmailPasswordFields
          email={email}
          password={password}
          emailId="auth-email"
          passwordId="auth-password"
          invalid={hasError}
          errorId={hasError ? AUTH_ERROR_ID : undefined}
          onEmailChange={(value) => onPatch({ email: value })}
          onPasswordChange={(value) => onPatch({ password: value })}
        />
        <AuthError id={AUTH_ERROR_ID} message={error} />
        <Button onClick={onSignIn} disabled={submitting} className="w-full">
          Ingresar
        </Button>
      </TabsContent>
      <TabsContent value="register" className="grid gap-4 pt-4">
        <RolePreferencePicker
          value={signupRole}
          onChange={(value: SignupRolePreference) => onPatch({ signupRole: value })}
          disabled={submitting}
        />
        <div className="grid gap-2">
          <Label htmlFor="auth-name">Nombre</Label>
          <Input
            id="auth-name"
            value={name}
            onChange={(e) => onPatch({ name: e.target.value })}
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? AUTH_ERROR_ID : undefined}
          />
        </div>
        <EmailPasswordFields
          email={email}
          password={password}
          emailId="auth-email-reg"
          passwordId="auth-password-reg"
          invalid={hasError}
          errorId={hasError ? AUTH_ERROR_ID : undefined}
          onEmailChange={(value) => onPatch({ email: value })}
          onPasswordChange={(value) => onPatch({ password: value })}
        />
        <AuthError id={AUTH_ERROR_ID} message={error} />
        <LegalAcceptanceFields
          acceptedTerms={acceptedTerms}
          acceptedAge={acceptedAge}
          onAcceptedTermsChange={(value) => onPatch({ acceptedTerms: value })}
          onAcceptedAgeChange={(value) => onPatch({ acceptedAge: value })}
          disabled={submitting}
        />
        <Button
          onClick={onSignUp}
          disabled={submitting || !registerLegalOk}
          className="w-full"
        >
          Crear cuenta
        </Button>
      </TabsContent>
    </Tabs>
  );
}

type EmailPasswordFieldsProps = {
  email: string;
  password: string;
  emailId: string;
  passwordId: string;
  invalid?: boolean;
  errorId?: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
};

function EmailPasswordFields({
  email,
  password,
  emailId,
  passwordId,
  invalid = false,
  errorId,
  onEmailChange,
  onPasswordChange,
}: EmailPasswordFieldsProps) {
  return (
    <>
      <div className="grid gap-2">
        <Label htmlFor={emailId}>Correo</Label>
        <Input
          id={emailId}
          type="email"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          required
          aria-invalid={invalid || undefined}
          aria-describedby={errorId}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={passwordId}>Contraseña</Label>
        <Input
          id={passwordId}
          type="password"
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          required
          aria-invalid={invalid || undefined}
          aria-describedby={errorId}
        />
      </div>
    </>
  );
}

function AuthError({ id, message }: { id: string; message: string | null }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm text-sc-negative">
      {message}
    </p>
  );
}
