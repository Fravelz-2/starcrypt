import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";

import { getAdminDb, isAdminConfigured } from "@/lib/firebase/admin-db";
import { getDb } from "@/lib/firebase/client";
import {
  CACHE_REVALIDATE,
  CACHE_TAGS,
  listingSlugTag,
  sellerIdTag,
  sellerListingsTag,
  sellerSlugTag,
} from "@/lib/marketplace/cache-tags";
import { listingFromDoc, sellerFromDoc } from "@/lib/marketplace/firestore-mappers";
import {
  BROWSABLE_LISTING_STATUSES,
  isListingPubliclyViewable,
} from "@/lib/marketplace/listing-status";
import {
  fetchBrowsableListingsFromFirestore,
  fetchCategoriesFromFirestore,
  fetchSellersFromFirestore,
} from "@/lib/marketplace/queries-firestore";
import type { Listing, Seller } from "@/types/marketplace";

const getCachedBrowsableListingsRaw = unstable_cache(
  fetchBrowsableListingsFromFirestore,
  ["catalog-listings"],
  {
    tags: [CACHE_TAGS.catalogListings],
    revalidate: CACHE_REVALIDATE.catalog,
  },
);

const getCachedSellersRaw = unstable_cache(
  fetchSellersFromFirestore,
  ["catalog-sellers"],
  {
    tags: [CACHE_TAGS.catalogSellers],
    revalidate: CACHE_REVALIDATE.catalog,
  },
);

const getCachedCategoriesRaw = unstable_cache(
  fetchCategoriesFromFirestore,
  ["catalog-categories"],
  {
    tags: [CACHE_TAGS.catalogCategories],
    revalidate: CACHE_REVALIDATE.catalog,
  },
);

export async function getCachedBrowsableListings(): Promise<Listing[]> {
  return getCachedBrowsableListingsRaw();
}

export async function getCachedSellers(): Promise<Seller[]> {
  return getCachedSellersRaw();
}

export async function getCachedCategories() {
  return getCachedCategoriesRaw();
}

async function fetchListingBySlugFromFirestore(
  slug: string,
): Promise<Listing | undefined> {
  if (isAdminConfigured()) {
    const snapshot = await getAdminDb()
      .collection("listings")
      .where("slug", "==", slug)
      .limit(1)
      .get();
    const document = snapshot.docs[0];
    if (!document) return undefined;
    const listing = listingFromDoc(document.id, document.data());
    return isListingPubliclyViewable(listing.status) ? listing : undefined;
  }

  const db = await getDb();
  const snapshot = await getDocs(
    query(collection(db, "listings"), where("slug", "==", slug)),
  );
  const document = snapshot.docs[0];
  if (!document) return undefined;
  const listing = listingFromDoc(document.id, document.data());
  return isListingPubliclyViewable(listing.status) ? listing : undefined;
}

function getCachedListingBySlugRaw(slug: string): Promise<Listing | undefined> {
  return unstable_cache(
    () => fetchListingBySlugFromFirestore(slug),
    ["listing-by-slug", slug],
    {
      tags: [listingSlugTag(slug), CACHE_TAGS.catalogListings],
      revalidate: CACHE_REVALIDATE.catalog,
    },
  )();
}

async function fetchSellerByIdFromFirestore(id: string): Promise<Seller | undefined> {
  if (isAdminConfigured()) {
    const snapshot = await getAdminDb().collection("sellers").doc(id).get();
    if (!snapshot.exists) return undefined;
    return sellerFromDoc(snapshot.id, snapshot.data()!);
  }

  const db = await getDb();
  const snapshot = await getDoc(doc(db, "sellers", id));
  if (!snapshot.exists()) return undefined;
  return sellerFromDoc(snapshot.id, snapshot.data());
}

function getCachedSellerByIdRaw(id: string): Promise<Seller | undefined> {
  return unstable_cache(() => fetchSellerByIdFromFirestore(id), ["seller-by-id", id], {
    tags: [sellerIdTag(id), CACHE_TAGS.catalogSellers],
    revalidate: CACHE_REVALIDATE.catalog,
  })();
}

async function fetchSellerBySlugFromFirestore(
  slug: string,
): Promise<Seller | undefined> {
  if (isAdminConfigured()) {
    const snapshot = await getAdminDb()
      .collection("sellers")
      .where("slug", "==", slug)
      .limit(1)
      .get();
    const document = snapshot.docs[0];
    if (!document) return undefined;
    return sellerFromDoc(document.id, document.data());
  }

  const db = await getDb();
  const snapshot = await getDocs(
    query(collection(db, "sellers"), where("slug", "==", slug)),
  );
  const document = snapshot.docs[0];
  if (!document) return undefined;
  return sellerFromDoc(document.id, document.data());
}

function getCachedSellerBySlugRaw(slug: string): Promise<Seller | undefined> {
  return unstable_cache(
    () => fetchSellerBySlugFromFirestore(slug),
    ["seller-by-slug", slug],
    {
      tags: [sellerSlugTag(slug), CACHE_TAGS.catalogSellers],
      revalidate: CACHE_REVALIDATE.catalog,
    },
  )();
}

async function fetchListingsBySellerFromFirestore(
  sellerId: string,
): Promise<Listing[]> {
  if (isAdminConfigured()) {
    const snapshot = await getAdminDb()
      .collection("listings")
      .where("sellerId", "==", sellerId)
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
      where("sellerId", "==", sellerId),
      where("status", "in", BROWSABLE_LISTING_STATUSES),
    ),
  );
  return snapshot.docs.map((document) => listingFromDoc(document.id, document.data()));
}

function getCachedListingsBySellerRaw(sellerId: string): Promise<Listing[]> {
  return unstable_cache(
    () => fetchListingsBySellerFromFirestore(sellerId),
    ["seller-listings", sellerId],
    {
      tags: [sellerListingsTag(sellerId), CACHE_TAGS.catalogListings],
      revalidate: CACHE_REVALIDATE.catalog,
    },
  )();
}

export const getCachedListingBySlug = cache(getCachedListingBySlugRaw);
export const getCachedSellerById = cache(getCachedSellerByIdRaw);
export const getCachedSellerBySlug = cache(getCachedSellerBySlugRaw);
export const getCachedListingsBySeller = cache(getCachedListingsBySellerRaw);
