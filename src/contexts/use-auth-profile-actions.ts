"use client";

import { useCallback } from "react";

import {
  changeAuthPassword,
  getIdToken,
  updateAuthDisplayName,
  updateAuthPhotoURL,
} from "@/lib/firebase/auth";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { loadUserProfile } from "@/lib/auth/load-user-profile";
import { normalizeUserProfile } from "@/lib/auth/display-name";
import {
  updateUserAccountRoles,
  updateUserProfileFields,
  uploadUserAvatar,
} from "@/lib/marketplace/mutations";
import { mergeAccountRoles, type AccountRole } from "@/lib/auth/roles";
import type { User } from "@/types/user";

type ProfileActionsOptions = {
  user: User | null;
  setFirebaseUser: React.Dispatch<React.SetStateAction<User | null>>;
};

function requireFirebase(): void {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase no está configurado.");
  }
}

export function useAuthProfileActions({
  user,
  setFirebaseUser,
}: ProfileActionsOptions) {
  const updateUserRoles = useCallback(
    async (accountRoles: AccountRole[]) => {
      if (!user || accountRoles.length === 0) return;
      requireFirebase();
      if (!user.firebaseUid) throw new Error("No autenticado");

      const roles = mergeAccountRoles(accountRoles, user.roles);
      const nextRoles = await updateUserAccountRoles(
        user.firebaseUid,
        accountRoles,
        user.roles,
      );
      const nextUser = { ...user, roles: nextRoles };
      if (accountRoles.includes("seller")) {
        const token = await getIdToken();
        if (token) {
          await fetch("/api/sellers/ensure-profile", {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
          });
        }
      }
      setFirebaseUser(nextUser);
    },
    [setFirebaseUser, user],
  );

  const refreshProfile = useCallback(async () => {
    requireFirebase();
    if (!user?.firebaseUid) return;
    const profile = await loadUserProfile({
      uid: user.firebaseUid,
      email: user.email,
      name: user.name,
    });
    setFirebaseUser(profile);
  }, [setFirebaseUser, user]);

  const updateUserProfile = useCallback(
    async (updates: {
      name?: string;
      avatarUrl?: string;
      password?: string;
      currentPassword?: string;
    }) => {
      if (!user) throw new Error("No autenticado");
      requireFirebase();

      if (updates.password) {
        if (!updates.currentPassword) {
          throw new Error("Confirma tu contraseña actual.");
        }
        await changeAuthPassword(user.email, updates.currentPassword, updates.password);
        return;
      }

      const profileUpdates: { name?: string; avatarUrl?: string } = {};
      if (updates.name !== undefined) profileUpdates.name = updates.name;
      if (updates.avatarUrl !== undefined) profileUpdates.avatarUrl = updates.avatarUrl;

      if (Object.keys(profileUpdates).length === 0) return;

      const nextUser = await updateUserProfileFields(profileUpdates);
      if (profileUpdates.name) {
        await updateAuthDisplayName(profileUpdates.name);
      }
      if (profileUpdates.avatarUrl) {
        await updateAuthPhotoURL(profileUpdates.avatarUrl);
      }
      setFirebaseUser(normalizeUserProfile({ ...user, ...nextUser }));
    },
    [setFirebaseUser, user],
  );

  const uploadProfilePhoto = useCallback(
    async (file: File) => {
      if (!user) throw new Error("No autenticado");
      requireFirebase();

      const nextUser = await uploadUserAvatar(file);
      if (nextUser.avatarUrl) {
        await updateAuthPhotoURL(nextUser.avatarUrl);
      }
      setFirebaseUser(normalizeUserProfile({ ...user, ...nextUser }));
    },
    [setFirebaseUser, user],
  );

  return {
    updateUserRoles,
    updateUserProfile,
    uploadProfilePhoto,
    refreshProfile,
  };
}
