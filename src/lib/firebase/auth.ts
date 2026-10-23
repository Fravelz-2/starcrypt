import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type Auth,
  type User as FirebaseUser,
} from "firebase/auth";

import { isFirebaseConfigured } from "@/lib/firebase/enabled";

let appPromise: Promise<FirebaseApp> | null = null;

async function getFirebaseApp(): Promise<FirebaseApp> {
  if (!appPromise) {
    appPromise = (async () => {
      if (!isFirebaseConfigured()) {
        throw new Error("Firebase no está configurado.");
      }
      const { getFirebaseConfig } = await import("@/lib/firebase/config");
      return getApps().length ? getApp() : initializeApp(getFirebaseConfig());
    })();
  }
  return appPromise;
}

let authPromise: Promise<Auth> | null = null;

async function getClientAuth(): Promise<Auth> {
  if (!authPromise) {
    authPromise = getFirebaseApp().then((app) => getAuth(app));
  }
  return authPromise;
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(await getClientAuth(), email, password);
}

export async function signUpWithEmail(email: string, password: string) {
  return createUserWithEmailAndPassword(await getClientAuth(), email, password);
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(await getClientAuth(), provider);
}

export async function signOutUser() {
  return signOut(await getClientAuth());
}

export function subscribeToAuthState(callback: (user: FirebaseUser | null) => void) {
  if (!isFirebaseConfigured()) {
    callback(null);
    return () => {};
  }

  let cancelled = false;
  let unsub: (() => void) | undefined;

  void getClientAuth().then((auth) => {
    if (cancelled) return;
    unsub = onAuthStateChanged(auth, callback);
  });

  return () => {
    cancelled = true;
    unsub?.();
  };
}

export async function getIdToken(forceRefresh = false) {
  if (!isFirebaseConfigured()) return null;
  const auth = await getClientAuth();
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken(forceRefresh);
}

export async function getCurrentFirebaseUser() {
  if (!isFirebaseConfigured()) return null;
  const auth = await getClientAuth();
  return auth.currentUser;
}

export async function getAuthProviderIds(): Promise<string[]> {
  if (!isFirebaseConfigured()) return ["password"];
  const auth = await getClientAuth();
  const user = auth.currentUser;
  if (!user) return [];
  return user.providerData.map((provider) => provider.providerId);
}

export async function updateAuthDisplayName(name: string) {
  const auth = await getClientAuth();
  const user = auth.currentUser;
  if (!user) throw new Error("No autenticado");
  await updateProfile(user, { displayName: name });
}

export async function updateAuthPhotoURL(photoURL: string) {
  const auth = await getClientAuth();
  const user = auth.currentUser;
  if (!user) throw new Error("No autenticado");
  await updateProfile(user, { photoURL });
}

export async function changeAuthPassword(
  email: string,
  currentPassword: string,
  newPassword: string,
) {
  const auth = await getClientAuth();
  const user = auth.currentUser;
  if (!user) throw new Error("No autenticado");
  const credential = EmailAuthProvider.credential(email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export { isFirebaseConfigured };
