import { jsonOk } from "@/lib/api/response";
import { CACHE_REVALIDATE } from "@/lib/marketplace/cache-tags";
import { getFxRates } from "@/lib/fx/rates";

const FX_CACHE_CONTROL = `public, s-maxage=${CACHE_REVALIDATE.fx}, stale-while-revalidate=${CACHE_REVALIDATE.fx / 2}`;

export async function GET() {
  const rates = await getFxRates();
  return jsonOk({ rates }, { headers: { "Cache-Control": FX_CACHE_CONTROL } });
}
