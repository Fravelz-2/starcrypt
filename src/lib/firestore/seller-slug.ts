import type { Firestore } from "firebase-admin/firestore";

import { slugify } from "@/lib/firestore/utils";

export function sellerSlugBase(name: string, uid: string): string {
  return slugify(name) || `seller-${uid.slice(0, 8)}`;
}

export async function resolveUniqueSellerSlug(
  db: Firestore,
  name: string,
  uid: string,
  sellerId: string,
): Promise<string> {
  const base = sellerSlugBase(name, uid);
  const taken = await db.collection("sellers").where("slug", "==", base).limit(1).get();
  if (taken.empty || taken.docs[0].id === sellerId) return base;

  const withUidSuffix = `${base}-${uid.slice(0, 8)}`;
  const takenSuffix = await db
    .collection("sellers")
    .where("slug", "==", withUidSuffix)
    .limit(1)
    .get();
  if (takenSuffix.empty || takenSuffix.docs[0].id === sellerId) return withUidSuffix;

  return `${base}-${uid.slice(-8)}`;
}

export async function resolveSellerSlugForCreation(
  db: Firestore,
  name: string,
  uid: string,
  sellerId: string,
): Promise<string> {
  const existing = await db.collection("sellers").doc(sellerId).get();
  const existingSlug = existing.data()?.slug;
  if (existing.exists && typeof existingSlug === "string" && existingSlug.length > 0) {
    return existingSlug;
  }
  return resolveUniqueSellerSlug(db, name, uid, sellerId);
}
