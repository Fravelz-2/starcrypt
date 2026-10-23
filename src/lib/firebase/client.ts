import type { Firestore } from "firebase/firestore";

import { isFirebaseConfigured } from "@/lib/firebase/enabled";

let dbPromise: Promise<Firestore> | null = null;

export async function getDb(): Promise<Firestore> {
  if (!dbPromise) {
    dbPromise = (async () => {
      if (!isFirebaseConfigured()) {
        throw new Error(
          "Firebase no está configurado. Revisa las variables NEXT_PUBLIC_FIREBASE_*.",
        );
      }

      const [
        { getApp, getApps, initializeApp },
        { getFirestore },
        { getFirebaseConfig },
      ] = await Promise.all([
        import("firebase/app"),
        import("firebase/firestore"),
        import("@/lib/firebase/config"),
      ]);

      const app = getApps().length ? getApp() : initializeApp(getFirebaseConfig());
      return getFirestore(app);
    })();
  }

  return dbPromise;
}
