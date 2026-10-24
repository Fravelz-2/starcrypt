"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { User as FirebaseUser } from "firebase/auth";
import { useRouter } from "next/navigation";

import {
  getCurrentFirebaseUser,
  signInWithEmail,
  signInWithGoogle as signInWithGooglePopup,
  signOutUser,
  signUpWithEmail,
  subscribeToAuthState,
} from "@/lib/firebase/auth";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { loadUserProfile } from "@/lib/auth/load-user-profile";
import { normalizeUserProfile } from "@/lib/auth/display-name";
import {
  establishServerSession,
  SessionSyncError,
} from "@/lib/auth/establish-server-session";
import { clearSessionCookie, syncSessionCookie } from "@/lib/auth/session-cookie";
import { useAuthProfileActions } from "@/contexts/use-auth-profile-actions";
import { usePermissionsLoader } from "@/hooks/use-permissions";
import type { AccountRole, SignupRolePreference } from "@/lib/auth/roles";
import type { Permission } from "@/types/permissions";
import type { User } from "@/types/user";

export type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  /** Cookie `__session` lista para que el servidor reconozca la cuenta. */
  serverSessionReady: boolean;
  refreshServerSession: () => Promise<boolean>;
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

async function syncFirebaseServerSession(user: FirebaseUser): Promise<boolean> {
  return establishServerSession(user, syncSessionCookie);
}

export function useAuthProviderValue(): AuthContextValue {
  const router = useRouter();
  const refreshRouteRef = useRef(router.refresh);
  const pendingSignupRolesRef = useRef<SignupRolePreference | null>(null);
  const pendingTermsAcceptanceRef = useRef(false);
  const refreshedUidRef = useRef<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(() => !isFirebaseConfigured());
  const [serverSessionReady, setServerSessionReady] = useState(
    () => !isFirebaseConfigured(),
  );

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
    refreshRouteRef.current = router.refresh;
  }, [router]);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      return;
    }

    const unsubscribe = subscribeToAuthState(async (authUser) => {
      if (!authUser) {
        refreshedUidRef.current = null;
        setFirebaseUser(null);
        setServerSessionReady(false);
        setAuthReady(true);
        return;
      }

      try {
        const synced = await syncFirebaseServerSession(authUser);
        setServerSessionReady(synced);
        if (synced && refreshedUidRef.current !== authUser.uid) {
          refreshedUidRef.current = authUser.uid;
          refreshRouteRef.current();
        }
        await resolveProfile(
          authUser.uid,
          authUser.email ?? "",
          authUser.displayName ?? undefined,
        );
      } catch {
        setServerSessionReady(false);
      } finally {
        setAuthReady(true);
      }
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
      const synced = await syncFirebaseServerSession(credential.user);
      setServerSessionReady(synced);
      if (!synced) throw new SessionSyncError();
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
      const synced = await syncFirebaseServerSession(credential.user);
      setServerSessionReady(synced);
      if (!synced) throw new SessionSyncError();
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
      const synced = await syncFirebaseServerSession(credential.user);
      setServerSessionReady(synced);
      if (!synced) throw new SessionSyncError();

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
    refreshedUidRef.current = null;
    setServerSessionReady(false);
    setFirebaseUser(null);
  }, []);

  const refreshServerSession = useCallback(async () => {
    const current = await getCurrentFirebaseUser();
    if (!current) {
      setServerSessionReady(false);
      return false;
    }

    const synced = await syncFirebaseServerSession(current);
    setServerSessionReady(synced);
    if (synced) {
      refreshedUidRef.current = current.uid;
      router.refresh();
    }
    return synced;
  }, [router]);

  const profileActions = useAuthProfileActions({
    user,
    setFirebaseUser,
  });

  return useMemo(
    () => ({
      user,
      isLoading,
      serverSessionReady,
      refreshServerSession,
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
      serverSessionReady,
      refreshServerSession,
      permissionsState,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      profileActions,
    ],
  );
}
