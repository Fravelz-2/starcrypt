import { collection, getDocs, query, where } from "firebase/firestore";

import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin-db";
import { getDb } from "@/lib/firebase/client";
import {
  categoryFromDoc,
  listingFromDoc,
  sellerFromDoc,
} from "@/lib/marketplace/firestore-mappers";
import { BROWSABLE_LISTING_STATUSES } from "@/lib/marketplace/listing-status";
import type { Category, Listing, Seller } from "@/types/marketplace";

export async function fetchCategoriesFromFirestore(): Promise<Category[]> {
  if (isAdminConfigured()) {
    const snapshot = await getAdminDb().collection("categories").get();
    return snapshot.docs.map((document) =>
      categoryFromDoc(document.id, document.data()),
    );
  }

  const db = await getDb();
  const snapshot = await getDocs(collection(db, "categories"));
  return snapshot.docs.map((document) => categoryFromDoc(document.id, document.data()));
}

export async function fetchBrowsableListingsFromFirestore(): Promise<Listing[]> {
  if (isAdminConfigured()) {
    const snapshot = await getAdminDb()
      .collection("listings")
      .where("status", "in", BROWSABLE_LISTING_STATUSES)
      .get();
    return snapshot.docs.map((document) =>
      listingFromDoc(document.id, document.data()),
    );
  }

  const db = await getDb();
  const snapshot = await getDocs(
    query(
      collection(db, "listings"),
      where("status", "in", BROWSABLE_LISTING_STATUSES),
    ),
  );

  return snapshot.docs.map((document) => listingFromDoc(document.id, document.data()));
}

export async function fetchSellersFromFirestore(): Promise<Seller[]> {
  if (isAdminConfigured()) {
    const snapshot = await getAdminDb().collection("sellers").get();
    return snapshot.docs.map((document) => sellerFromDoc(document.id, document.data()));
  }

  const db = await getDb();
  const snapshot = await getDocs(collection(db, "sellers"));
  return snapshot.docs.map((document) => sellerFromDoc(document.id, document.data()));
}
