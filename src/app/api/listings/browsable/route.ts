import type { NextRequest } from "next/server";

import { jsonOk } from "@/lib/api/response";
import { handleApiError } from "@/lib/api/response";
import { CACHE_REVALIDATE } from "@/lib/marketplace/cache-tags";
import { isListingPurchasable } from "@/lib/marketplace/listing-status";
import { getBrowsableListings } from "@/lib/marketplace/queries";

const CATALOG_CACHE_CONTROL = `public, s-maxage=${CACHE_REVALIDATE.catalog}, stale-while-revalidate=${CACHE_REVALIDATE.catalog * 2}`;

export async function GET(request: NextRequest) {
  try {
    const purchasableOnly = request.nextUrl.searchParams.get("purchasable") === "1";
    const listings = await getBrowsableListings();
    const filtered = purchasableOnly
      ? listings.filter((listing) => isListingPurchasable(listing))
      : listings;
    return jsonOk(
      { listings: filtered },
      { headers: { "Cache-Control": CATALOG_CACHE_CONTROL } },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
