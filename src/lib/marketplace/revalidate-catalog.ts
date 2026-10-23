import "server-only";

import { revalidatePath, revalidateTag } from "next/cache";

import {
  CACHE_TAGS,
  listingIdTag,
  listingSlugTag,
  sellerIdTag,
  sellerListingsTag,
  sellerSlugTag,
} from "@/lib/marketplace/cache-tags";

const REVALIDATE_PROFILE = { expire: 0 } as const;

type ListingRevalidateInput = {
  id: string;
  slug: string;
  sellerId: string;
};

export function revalidateListingChange(listing: ListingRevalidateInput): void {
  revalidateTag(CACHE_TAGS.catalogListings, REVALIDATE_PROFILE);
  revalidateTag(listingSlugTag(listing.slug), REVALIDATE_PROFILE);
  revalidateTag(listingIdTag(listing.id), REVALIDATE_PROFILE);
  revalidateTag(sellerListingsTag(listing.sellerId), REVALIDATE_PROFILE);
  revalidatePath("/");
  revalidatePath("/explorar");
  revalidatePath(`/producto/${listing.slug}`);
}

export function revalidateNewListing(listing: ListingRevalidateInput): void {
  revalidateTag(CACHE_TAGS.catalogListings, REVALIDATE_PROFILE);
  revalidateTag(listingSlugTag(listing.slug), REVALIDATE_PROFILE);
  revalidateTag(listingIdTag(listing.id), REVALIDATE_PROFILE);
  revalidateTag(sellerListingsTag(listing.sellerId), REVALIDATE_PROFILE);
  revalidatePath("/");
  revalidatePath("/explorar");
}

type SellerRevalidateInput = {
  id: string;
  slug: string;
};

export function revalidateCategories(): void {
  revalidateTag(CACHE_TAGS.catalogCategories, REVALIDATE_PROFILE);
  revalidatePath("/");
  revalidatePath("/explorar");
  revalidatePath("/vender");
}

export function revalidateSellerChange(seller: SellerRevalidateInput): void {
  revalidateTag(CACHE_TAGS.catalogSellers, REVALIDATE_PROFILE);
  revalidateTag(sellerIdTag(seller.id), REVALIDATE_PROFILE);
  revalidateTag(sellerSlugTag(seller.slug), REVALIDATE_PROFILE);
  revalidatePath(`/vendedor/${seller.slug}`);
}
