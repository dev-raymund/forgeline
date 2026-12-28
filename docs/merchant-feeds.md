# Google Merchant Center feeds

Two product feeds for Google's free product listings, one per market. Both
are RSS 2.0 with the `g:` namespace and are generated from the catalog
(`lib/data/catalog.ts`) at build time, so they change only when the site is
redeployed.

| Market | Feed URL |
| --- | --- |
| United States | https://forgeline.live/feeds/google-us.xml |
| Australia | https://forgeline.live/feeds/google-au.xml |

Code: `lib/merchant-feed.ts` (builder) and `app/feeds/google-<market>.xml/route.ts`.

## Where each field comes from

| Field | Source |
| --- | --- |
| `g:id` | Product `id` (for example `fl-gear-001`). If a product ever has variants with different options, one item per variant: `<product id>-<variant id>`, grouped by `g:item_group_id` = product `id` |
| `title` | The fuller title in `FEED_TITLES` (`lib/merchant-feed.ts`) if the product has one, otherwise the product `name` (plus the variant name for variant items) |
| `description` | Product `description` paragraphs, joined as plain text |
| `link` | `https://forgeline.live/products/<slug>` |
| `g:image_link` | First product photo, absolute URL (same files the site shows) |
| `g:additional_image_link` | Further product photos, if any |
| `g:price` | US feed: `price`. AU feed: `marketPrices.AU`. Both in USD, shipping included. A product with no price for a market is left out of that feed |
| `g:availability` | Always `in_stock` (no stock counts are published) |
| `g:condition` | Always `new` |
| `g:identifier_exists` | Always `no` (no GTINs; no brand is claimed) |
| `g:shipping` | Country `US` or `AU`, price `0.00 USD`, because shipping is included in the product price |
| `g:product_type` | Collection name (Gear, Home, Tech, Active, Tools) |
| `g:color` / `g:size` / `g:material` / `g:pattern` | From `PRODUCT_ATTRIBUTES` (`lib/merchant-feed.ts`) where the catalog states them, or from the variant's option values for variant items |

`g:google_product_category` is not set: Google assigns a category itself, and
no product is mapped by hand. Only published, non-demo products are included.

Product pages also carry Open Graph product tags (`og:type` product,
`product:price:amount` and `product:price:currency` with the US price in USD,
product photo as `og:image`), so links shared on Pinterest and Facebook show
the price and photo. The sitemap lists each product's photos.

## What the owner does in Merchant Center

1. Create or open the Merchant Center account for forgeline.live and verify
   and claim the website (the owner adds any verification tag or DNS record).
2. **Products → Add products → Add from a file → Enter a link to your file**.
   Add the US feed URL with target country United States, language English,
   and a daily scheduled fetch. Repeat with the AU feed URL for Australia.
   Currency is USD for both.
3. **Shipping**: set up a shipping service for each country that matches the
   /shipping page: free shipping (price included), handling time and transit
   time as stated on that page. Do not promise faster times than the page.
4. **Returns**: set the return policy to match the /returns page: no
   change-of-mind returns; damaged, faulty or wrong items replaced or refunded
   when reported within the period the page states. Link to
   https://forgeline.live/returns.
5. Enable **free listings** (Growth → Manage programs) for both countries.
6. Check **Products → Diagnostics** after the first fetch and fix anything
   flagged in the catalog, then redeploy.

When a price, photo or product changes in the catalog, the feeds follow on the
next deploy and Merchant Center picks them up on its next scheduled fetch.
