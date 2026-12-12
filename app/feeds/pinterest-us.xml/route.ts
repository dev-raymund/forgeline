import { merchantFeedResponse } from "@/lib/merchant-feed";

/**
 * Pinterest catalog feed for the US market: the Merchant Center feed without
 * google_product_category, which Pinterest's ingestion rejects. Prerendered.
 */
export const dynamic = "force-static";

export async function GET() {
  return merchantFeedResponse("US", { googleCategory: false });
}
