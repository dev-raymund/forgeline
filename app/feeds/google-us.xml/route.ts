import { merchantFeedResponse } from "@/lib/merchant-feed";

/** Google Merchant Center feed for the US market, prerendered at build time. */
export const dynamic = "force-static";

export async function GET() {
  return merchantFeedResponse("US");
}
