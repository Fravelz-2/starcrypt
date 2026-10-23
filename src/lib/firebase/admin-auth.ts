import type { Auth } from "firebase-admin/auth";

import { getAdminApp } from "@/lib/firebase/admin-db";

let adminAuth: Auth | undefined;

export async function getAdminAuth(): Promise<Auth> {
  if (!adminAuth) {
    const { getAuth } = await import("firebase-admin/auth");
    adminAuth = getAuth(getAdminApp());
  }
  return adminAuth;
}
