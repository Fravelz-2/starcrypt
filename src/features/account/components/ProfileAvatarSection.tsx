"use client";

import { useRef } from "react";
import { CameraIcon, Loader2Icon } from "lucide-react";

import { resolveUserAvatarUrl } from "@/lib/auth/user-avatar";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/ui/user-avatar";
import type { User } from "@/types/user";

type ProfileAvatarSectionProps = {
  user: User;
  avatarPreview: string | null;
  uploadingPhoto: boolean;
  onPhotoSelect: (file: File) => void;
};

export function ProfileAvatarSection({
  user,
  avatarPreview,
  uploadingPhoto,
  onPhotoSelect,
}: ProfileAvatarSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputId = `profile-photo-${user.id}`;
  const avatarSrc = avatarPreview ?? resolveUserAvatarUrl(user);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="relative shrink-0">
        <UserAvatar name={user.name} src={avatarSrc} size="lg" />
        {uploadingPhoto && (
          <div className="absolute inset-0 flex items-center justify-center rounded-full bg-sc-bg/80">
            <Loader2Icon className="size-5 animate-spin text-sc-yellow-text" />
          </div>
        )}
      </div>
      <div className="space-y-2">
        <p className="text-sm font-medium text-sc-text">Foto de perfil</p>
        <p className="text-sm text-sc-text-muted">JPG, PNG o WebP. Máximo 2 MB.</p>
        <input
          ref={fileInputRef}
          id={fileInputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          className="hidden"
          aria-label="Seleccionar foto de perfil"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onPhotoSelect(file);
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploadingPhoto}
          onClick={() => fileInputRef.current?.click()}
          aria-controls={fileInputId}
        >
          <CameraIcon className="size-4" />
          {uploadingPhoto ? "Subiendo..." : "Cambiar foto"}
        </Button>
      </div>
    </div>
  );
}
