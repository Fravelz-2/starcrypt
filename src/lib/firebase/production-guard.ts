import { isFirebaseConfigured } from "@/lib/firebase/enabled";

/** App requires Firebase to protect auth and marketplace routes. */
export function isMissingFirebaseConfig(): boolean {
  return !isFirebaseConfigured();
}
