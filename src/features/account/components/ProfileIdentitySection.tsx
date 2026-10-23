"use client";

import { Loader2Icon } from "lucide-react";

import { providerLabel } from "@/features/account/components/profile-settings-utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProfileIdentitySectionProps = {
  name: string;
  email: string;
  providers: string[];
  nameChanged: boolean;
  savingName: boolean;
  usesGoogle: boolean;
  onNameChange: (value: string) => void;
  onSaveName: () => void;
};

export function ProfileIdentitySection({
  name,
  email,
  providers,
  nameChanged,
  savingName,
  usesGoogle,
  onNameChange,
  onSaveName,
}: ProfileIdentitySectionProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="profile-name">Nombre</Label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="profile-name"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            autoComplete="name"
          />
          <Button
            type="button"
            disabled={!nameChanged || savingName}
            onClick={onSaveName}
            className="sm:w-auto"
          >
            {savingName ? (
              <Loader2Icon className="size-4 animate-spin" />
            ) : (
              "Guardar nombre"
            )}
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="profile-email">Correo</Label>
        <Input
          id="profile-email"
          value={email}
          readOnly
          disabled
          className="bg-sc-bg/60"
        />
        <p className="text-xs text-sc-text-muted">
          El correo no se puede cambiar desde aquí.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Método de acceso</Label>
        <div className="flex min-h-10 flex-wrap items-center gap-2">
          {providers.length === 0 ? (
            <span className="text-sm text-sc-text-muted">Cargando...</span>
          ) : (
            providers.map((providerId) => (
              <Badge key={providerId} variant="secondary">
                {providerLabel(providerId)}
              </Badge>
            ))
          )}
        </div>
        {usesGoogle && (
          <p className="text-xs text-sc-text-muted">
            Tu foto y nombre también pueden sincronizarse desde Google al iniciar
            sesión.
          </p>
        )}
      </div>
    </div>
  );
}
