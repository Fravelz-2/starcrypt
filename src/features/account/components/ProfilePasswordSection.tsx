"use client";

import { Loader2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type ProfilePasswordSectionProps = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  savingPassword: boolean;
  onCurrentPasswordChange: (value: string) => void;
  onNewPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onSubmit: () => void;
};

export function ProfilePasswordSection({
  currentPassword,
  newPassword,
  confirmPassword,
  savingPassword,
  onCurrentPasswordChange,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onSubmit,
}: ProfilePasswordSectionProps) {
  return (
    <>
      <Separator />
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-medium text-sc-text">Contraseña</h3>
          <p className="mt-1 text-sm text-sc-text-muted">
            Introduce tu contraseña actual para establecer una nueva.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="profile-current-password">Contraseña actual</Label>
            <Input
              id="profile-current-password"
              type="password"
              value={currentPassword}
              onChange={(event) => onCurrentPasswordChange(event.target.value)}
              autoComplete="current-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-new-password">Nueva contraseña</Label>
            <Input
              id="profile-new-password"
              type="password"
              value={newPassword}
              onChange={(event) => onNewPasswordChange(event.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-confirm-password">Confirmar contraseña</Label>
            <Input
              id="profile-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) => onConfirmPasswordChange(event.target.value)}
              autoComplete="new-password"
            />
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={
            savingPassword || !currentPassword || !newPassword || !confirmPassword
          }
          onClick={onSubmit}
        >
          {savingPassword ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            "Cambiar contraseña"
          )}
        </Button>
      </div>
    </>
  );
}
