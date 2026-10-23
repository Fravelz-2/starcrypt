"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  signInWithEmail,
  signInWithGoogle as signInWithGooglePopup,
  signOutUser,
  signUpWithEmail,
  subscribeToAuthState,
} from "@/lib/firebase/auth";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { loadUserProfile } from "@/lib/auth/load-user-profile";
import { normalizeUserProfile } from "@/lib/auth/display-name";
import { clearSessionCookie, syncSessionCookie } from "@/lib/auth/session-cookie";
import { useAuthProfileActions } from "@/contexts/use-auth-profile-actions";
import { usePermissionsLoader } from "@/hooks/use-permissions";
import type { AccountRole, SignupRolePreference } from "@/lib/auth/roles";
import type { Permission } from "@/types/permissions";
import type { User } from "@/types/user";

export type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  permissions: Set<Permission>;
  assignedRoleIds: string[];
  directPermissions: Permission[];
  permissionsLoaded: boolean;
  hasPermission: (permission: Permission) => boolean;
  refreshPermissions: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (
    email: string,
    password: string,
    name?: string,
    rolePreference?: SignupRolePreference,
  ) => Promise<void>;
  signInWithGoogle: (
    rolePreference?: SignupRolePreference,
  ) => Promise<{ isNewUser: boolean }>;
  signOut: () => Promise<void>;
  updateUserRoles: (roles: AccountRole[]) => Promise<void>;
  updateUserProfile: (updates: {
    name?: string;
    avatarUrl?: string;
    password?: string;
    currentPassword?: string;
  }) => Promise<void>;
  uploadProfilePhoto: (file: File) => Promise<void>;
  refreshProfile: () => Promise<void>;
};

function requireFirebase(): void {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase no está configurado.");
  }
}

export function useAuthProviderValue(): AuthContextValue {
  const pendingSignupRolesRef = useRef<SignupRolePreference | null>(null);
  const pendingTermsAcceptanceRef = useRef(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(() => !isFirebaseConfigured());

  const resolveProfile = useCallback(
    async (
      uid: string,
      email: string,
      name?: string,
      rolePreference?: SignupRolePreference,
      recordTermsAcceptance?: boolean,
    ) => {
      const preference = rolePreference ?? pendingSignupRolesRef.current ?? undefined;
      const termsAcceptance =
        recordTermsAcceptance ?? pendingTermsAcceptanceRef.current ?? undefined;
      const profile = await loadUserProfile({
        uid,
        email,
        name,
        rolePreference: preference,
        recordTermsAcceptance: termsAcceptance,
      });
      pendingSignupRolesRef.current = null;
      pendingTermsAcceptanceRef.current = false;
      setFirebaseUser(profile);
    },
    [],
  );

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      return;
    }

    const unsubscribe = subscribeToAuthState(async (authUser) => {
      if (!authUser) {
        setFirebaseUser(null);
        setAuthReady(true);
        return;
      }

      const token = await authUser.getIdToken();
      await Promise.all([
        syncSessionCookie(token),
        resolveProfile(
          authUser.uid,
          authUser.email ?? "",
          authUser.displayName ?? undefined,
        ),
      ]);
      setAuthReady(true);
    });

    return unsubscribe;
  }, [resolveProfile]);

  const isLoading = isFirebaseConfigured() && !authReady;
  const user = useMemo(
    () => (firebaseUser ? normalizeUserProfile(firebaseUser) : null),
    [firebaseUser],
  );

  const permissionsState = usePermissionsLoader(Boolean(user));

  const signIn = useCallback(
    async (email: string, password: string) => {
      requireFirebase();
      const credential = await signInWithEmail(email, password);
      const token = await credential.user.getIdToken();
      await syncSessionCookie(token);
      await resolveProfile(
        credential.user.uid,
        email,
        credential.user.displayName ?? undefined,
      );
    },
    [resolveProfile],
  );

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      name?: string,
      rolePreference: SignupRolePreference = "buyer",
    ) => {
      requireFirebase();
      pendingSignupRolesRef.current = rolePreference;
      pendingTermsAcceptanceRef.current = true;
      const credential = await signUpWithEmail(email, password);
      const token = await credential.user.getIdToken();
      await syncSessionCookie(token);
      await resolveProfile(credential.user.uid, email, name, rolePreference);
    },
    [resolveProfile],
  );

  const signInWithGoogle = useCallback(
    async (rolePreference?: SignupRolePreference) => {
      requireFirebase();
      pendingSignupRolesRef.current = rolePreference ?? null;
      if (rolePreference) pendingTermsAcceptanceRef.current = true;
      const credential = await signInWithGooglePopup();
      const token = await credential.user.getIdToken();
      await syncSessionCookie(token);

      const { creationTime, lastSignInTime } = credential.user.metadata;
      const isNewUser = creationTime === lastSignInTime;
      await resolveProfile(
        credential.user.uid,
        credential.user.email ?? "",
        credential.user.displayName ?? undefined,
        isNewUser ? rolePreference : undefined,
      );
      return { isNewUser };
    },
    [resolveProfile],
  );

  const signOut = useCallback(async () => {
    requireFirebase();
    await signOutUser();
    await clearSessionCookie();
    setFirebaseUser(null);
  }, []);

  const profileActions = useAuthProfileActions({
    user,
    setFirebaseUser,
  });

  return useMemo(
    () => ({
      user,
      isLoading,
      ...permissionsState,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      ...profileActions,
    }),
    [
      user,
      isLoading,
      permissionsState,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      profileActions,
    ],
  );
}
