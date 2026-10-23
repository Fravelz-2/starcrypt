import { handleApiError, jsonOk } from "@/lib/api/response";
import { CACHE_REVALIDATE } from "@/lib/marketplace/cache-tags";
import { getBrowsableListingIds } from "@/lib/marketplace/queries";

const CATALOG_CACHE_CONTROL = `public, s-maxage=${CACHE_REVALIDATE.catalog}, stale-while-revalidate=${CACHE_REVALIDATE.catalog * 2}`;

export async function GET() {
  try {
    const ids = await getBrowsableListingIds();
    return jsonOk({ ids }, { headers: { "Cache-Control": CATALOG_CACHE_CONTROL } });
  } catch (error) {
    return handleApiError(error);
  }
}
