import { categories as defaultCategories } from "@/data/categories";
import { isFirebaseConfigured } from "@/lib/firebase/enabled";
import { findCategoryById, mergeCategories } from "@/lib/marketplace/category-catalog";
import {
  isListingPurchasable,
  isListingPubliclyViewable,
} from "@/lib/marketplace/listing-status";
import {
  getCachedBrowsableListings,
  getCachedCategories,
  getCachedListingBySlug,
  getCachedListingsBySeller,
  getCachedSellerById,
  getCachedSellerBySlug,
  getCachedSellers,
} from "@/lib/marketplace/queries-cached";
import type { Category, Listing, Seller } from "@/types/marketplace";

export async function getBrowsableListings(): Promise<Listing[]> {
  if (!isFirebaseConfigured()) return [];
  return getCachedBrowsableListings();
}

export async function getCategories(): Promise<Category[]> {
  if (!isFirebaseConfigured()) return defaultCategories;
  try {
    const firestoreCategories = await getCachedCategories();
    return mergeCategories(firestoreCategories);
  } catch {
    return defaultCategories;
  }
}

export async function getCategoryById(id: string): Promise<Category | undefined> {
  const categories = await getCategories();
  return findCategoryById(categories, id);
}

export async function getSellers(): Promise<Seller[]> {
  if (!isFirebaseConfigured()) return [];
  return getCachedSellers();
}

export async function getSellerById(id: string): Promise<Seller | undefined> {
  if (!isFirebaseConfigured()) return undefined;
  return getCachedSellerById(id);
}

export async function getSellerBySlug(slug: string): Promise<Seller | undefined> {
  if (!isFirebaseConfigured()) return undefined;
  return getCachedSellerBySlug(slug);
}

export async function getListings(): Promise<Listing[]> {
  return getBrowsableListings();
}

export async function getBrowsableListingIds(): Promise<string[]> {
  const listings = await getBrowsableListings();
  return listings.map((listing) => listing.id);
}

export async function getPurchasableListings(): Promise<Listing[]> {
  const listings = await getBrowsableListings();
  return listings.filter((listing) => isListingPurchasable(listing));
}

export async function getListingBySlug(slug: string): Promise<Listing | undefined> {
  if (!isFirebaseConfigured()) return undefined;
  const listing = await getCachedListingBySlug(slug);
  if (!listing || !isListingPubliclyViewable(listing.status)) return undefined;
  return listing;
}

export async function getFeaturedListings(): Promise<Listing[]> {
  const listings = await getBrowsableListings();
  return listings.filter((listing) => listing.featured);
}

export async function getListingsBySeller(sellerId: string): Promise<Listing[]> {
  if (!isFirebaseConfigured()) return [];
  return getCachedListingsBySeller(sellerId);
}

export { getSellerReviews } from "@/lib/marketplace/seller-reviews";
export type { SellerReviewPublic } from "@/lib/marketplace/seller-reviews";
