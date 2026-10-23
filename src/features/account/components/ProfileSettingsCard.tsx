"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/contexts/auth-context";
import { mapFirebaseAuthError } from "@/features/auth/map-firebase-auth-error";
import { ProfileAvatarSection } from "@/features/account/components/ProfileAvatarSection";
import { ProfileIdentitySection } from "@/features/account/components/ProfileIdentitySection";
import { ProfilePasswordSection } from "@/features/account/components/ProfilePasswordSection";
import {
  isAcceptedImage,
  MAX_AVATAR_BYTES,
  uploadErrorMessage,
} from "@/features/account/components/profile-settings-utils";
import { accountRolesLabel, normalizeAccountRoles } from "@/lib/auth/roles";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { getAuthProviderIds } from "@/lib/firebase/auth";
import { cn } from "@/lib/cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { User } from "@/types/user";

type ProfileSettingsCardProps = {
  user: User;
};

export function ProfileSettingsCard({ user }: ProfileSettingsCardProps) {
  const { updateUserProfile, uploadProfilePhoto } = useAuth();

  const [nameOverride, setNameOverride] = useState<string | null>(null);
  const name = nameOverride ?? user.name;
  const [loadedProviders, setLoadedProviders] = useState<string[] | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    void getAuthProviderIds().then(setLoadedProviders);
  }, [user.id]);

  const providers = isFirebaseConfigured() ? (loadedProviders ?? []) : ["password"];
  const usesPassword = providers.includes("password");
  const usesGoogle = providers.includes("google.com");
  const nameChanged = name.trim() !== user.name && name.trim().length > 0;

  async function handleSaveName() {
    if (!nameChanged) return;
    setSavingName(true);
    setError(null);
    setMessage(null);
    try {
      await updateUserProfile({ name: name.trim() });
      setNameOverride(null);
      setMessage("Nombre actualizado.");
    } catch (err) {
      setError(mapFirebaseAuthError(err, "No se pudo guardar el nombre."));
    } finally {
      setSavingName(false);
    }
  }

  async function handlePhotoSelect(file: File) {
    if (!isAcceptedImage(file)) {
      setError("Usa una imagen JPG, PNG o WebP.");
      setMessage(null);
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError("La imagen debe pesar menos de 2 MB.");
      setMessage(null);
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setAvatarPreview(localPreview);
    setUploadingPhoto(true);
    setError(null);
    setMessage(null);

    try {
      await uploadProfilePhoto(file);
      setAvatarPreview(null);
      setMessage("Foto de perfil actualizada.");
    } catch (err) {
      setAvatarPreview(null);
      setError(uploadErrorMessage(err));
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploadingPhoto(false);
    }
  }

  async function handleChangePassword() {
    if (newPassword.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      setMessage(null);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Las contraseñas nuevas no coinciden.");
      setMessage(null);
      return;
    }

    setSavingPassword(true);
    setError(null);
    setMessage(null);
    try {
      await updateUserProfile({
        password: newPassword,
        currentPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Contraseña actualizada.");
    } catch (err) {
      setError(mapFirebaseAuthError(err, "No se pudo cambiar la contraseña."));
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Perfil</CardTitle>
        <CardDescription>
          Información general de tu cuenta. Los roles activos:{" "}
          <span className="text-sc-text">
            {accountRolesLabel(normalizeAccountRoles(user.roles))}
          </span>
          .
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <ProfileAvatarSection
          user={user}
          avatarPreview={avatarPreview}
          uploadingPhoto={uploadingPhoto}
          onPhotoSelect={(file) => void handlePhotoSelect(file)}
        />

        <Separator />

        <ProfileIdentitySection
          name={name}
          email={user.email}
          providers={providers}
          nameChanged={nameChanged}
          savingName={savingName}
          usesGoogle={usesGoogle}
          onNameChange={setNameOverride}
          onSaveName={() => void handleSaveName()}
        />

        {usesPassword && (
          <ProfilePasswordSection
            currentPassword={currentPassword}
            newPassword={newPassword}
            confirmPassword={confirmPassword}
            savingPassword={savingPassword}
            onCurrentPasswordChange={setCurrentPassword}
            onNewPasswordChange={setNewPassword}
            onConfirmPasswordChange={setConfirmPassword}
            onSubmit={() => void handleChangePassword()}
          />
        )}

        {error && (
          <p className={cn("text-sm text-sc-negative")} role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className={cn("text-sm text-sc-positive")} role="status">
            {message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
