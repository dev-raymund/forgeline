/**
 * Google Merchant Center product feeds (RSS 2.0 with the g: namespace), one
 * per market. Served from app/feeds/google-<market>.xml and prerendered at
 * build time. See docs/merchant-feeds.md.
 *
 * Only facts held in the catalog: no brand, GTIN, stock counts, ratings or
 * delivery promises. Prices are the site's prices for that market in USD,
 * shipping included, so every item declares free shipping to its country.
 */
import { getCollections, getProducts } from "./catalog";
import type { Market } from "./markets";
import { isIndexableProduct } from "./seo";
import { site } from "./site";
import { decimalPrice } from "./structured-data";
import type { Money, Product, ProductImage } from "./types";

const GOOGLE_NS = "http://base.google.com/ns/1.0";

/** Google's limit on g:additional_image_link values per item. */
const MAX_ADDITIONAL_IMAGES = 10;

/** Escapes text for XML element content and attribute values. */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    // Characters XML 1.0 does not allow at all.
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "");
}

/**
 * The price this market is charged, or undefined when the product isn't
 * priced for it (the product is then left out of that market's feed).
 * US uses `price`; AU uses `marketPrices.AU` only.
 */
export function feedPrice(product: Product, market: Market): Money | undefined {
  const price = market === "US" ? product.price : product.marketPrices?.AU;
  return price && price.currency === "USD" ? price : undefined;
}

function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

function imageUrl(image: ProductImage): string {
  return absoluteUrl(image.src);
}

function formatPrice(price: Money): string {
  return `${decimalPrice(price.amount)} ${price.currency}`;
}

function element(name: string, value: string): string {
  return `<${name}>${escapeXml(value)}</${name}>`;
}

interface FeedItem {
  readonly id: string;
  readonly groupId?: string;
  readonly title: string;
  readonly description: string;
  readonly link: string;
  readonly images: readonly string[];
  readonly price: Money;
  readonly productType: string;
  readonly googleCategory?: string;
  readonly options: Readonly<Record<string, string>>;
  /** Extra Google attributes, keyed by element name (e.g. "g:gender"). */
  readonly attributes: Readonly<Record<string, string>>;
}

/**
 * Google product taxonomy path per product slug, exactly as in Google's list
 * (google.com/basepages/producttype/taxonomy-with-ids.en-US.txt). Pinterest and
 * Merchant Center use it for search and shopping placement.
 */
const GOOGLE_CATEGORIES: Readonly<Record<string, string>> = {
  "travel-cable-organizer-bag": "Luggage & Bags > Luggage Accessories > Packing Organizers",
  "pop-up-card-holder": "Apparel & Accessories > Handbags, Wallets & Cases > Wallets & Money Clips",
  "passport-holder": "Apparel & Accessories > Handbags, Wallets & Cases > Wallets & Money Clips",
  "foldable-shoulder-bag": "Apparel & Accessories > Handbags, Wallets & Cases > Handbags",
  "heat-change-ceramic-mug": "Home & Garden > Kitchen & Dining > Tableware > Drinkware > Mugs",
  "silicone-stretch-lids": "Home & Garden > Kitchen & Dining > Food Storage",
  "silicone-food-storage-bag": "Home & Garden > Kitchen & Dining > Food Storage > Food Storage Bags",
  "foldable-laptop-stand": "Electronics > Electronics Accessories > Computer Accessories > Computer Risers & Stands",
  "braided-usb-c-cable": "Electronics > Electronics Accessories > Cables",
  "magnetic-cable-clips": "Electronics > Electronics Accessories > Cable Management",
  "phone-ring-holder": "Electronics > Communications > Telephony > Mobile Phone Accessories",
  "resistance-band": "Sporting Goods > Exercise & Fitness > Exercise Bands",
  "insulated-bottle-420": "Home & Garden > Kitchen & Dining > Food & Beverage Carriers > Water Bottles",
  "collapsible-water-bottle": "Home & Garden > Kitchen & Dining > Food & Beverage Carriers > Water Bottles",
  "quick-dry-towel": "Home & Garden > Linens & Bedding > Towels",
  "speed-jump-rope": "Sporting Goods > Exercise & Fitness > Cardio > Jump Ropes",
  "screwdriver-set-32-in-1": "Hardware > Tools > Screwdrivers",
  "packing-cubes-8-piece": "Luggage & Bags > Luggage Accessories > Packing Organizers",
  "desk-mat-30x70": "Electronics > Electronics Accessories > Computer Accessories > Mouse Pads",
  "pilates-grip-socks": "Apparel & Accessories > Clothing > Underwear & Socks > Socks",
};

/**
 * Fuller listing titles for the feeds only, per product slug: what the item
 * is first, then colour, material or size, as shoppers search. Page names
 * don't change. Every fact must also be in lib/data/catalog.ts. Products not
 * listed here use their catalog name.
 */
const FEED_TITLES: Readonly<Record<string, string>> = {
  "packing-cubes-8-piece": "Packing Cubes, 8-Piece Set, Grey, with Shoe Bag and Toiletry Bag",
  "desk-mat-30x70": "Desk Mat 30 x 70 cm (11.8 x 27.6 in), Dark Grey, Cloth Top, Rubber Base",
  "passport-holder":
    "Passport Holder, Black, 4 Card Slots, Hidden Compartment, 15 x 10 cm (5.9 x 3.9 in)",
  "foldable-laptop-stand": "Foldable Laptop Stand, Black Iron, 24.5 x 20 cm (9.6 x 7.9 in)",
  "braided-usb-c-cable": "Braided USB-C Cable, USB-A to USB-C, Nylon Cover, for Charging and Data",
  "phone-ring-holder": "Phone Ring Holder, Black Metal Finger Ring for the Back of a Phone",
  "pilates-grip-socks": "Pilates Grip Socks, Grey, Silicone Dots on the Sole, One Size EU 35-40",
  "screwdriver-set-32-in-1":
    "Screwdriver Set, 32-in-1, with Carry Case, for Electronics and Home Repairs",
};

/**
 * Colour, material and size per product slug, only where the catalog states
 * them, plus the gender and age group Google requires for clothing. Several
 * values are joined with a slash, main one first, as Google asks.
 */
const PRODUCT_ATTRIBUTES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "packing-cubes-8-piece": { "g:color": "Grey" },
  "desk-mat-30x70": {
    "g:color": "Dark Grey/Blue",
    "g:material": "Rubber/Cloth",
    "g:size": "30 x 70 cm",
  },
  "passport-holder": { "g:color": "Black", "g:size": "15 x 10 x 1 cm" },
  "foldable-laptop-stand": {
    "g:color": "Black",
    "g:material": "Iron",
    "g:size": "24.5 x 20 cm",
  },
  "braided-usb-c-cable": { "g:material": "Nylon" },
  "phone-ring-holder": { "g:color": "Black", "g:material": "Metal" },
  "pilates-grip-socks": {
    "g:color": "Grey",
    "g:material": "Cotton",
    "g:size": "One size",
    "g:gender": "female",
    "g:age_group": "adult",
  },
};

/** Variant option names Google has dedicated attributes for. */
const OPTION_ATTRIBUTES: Readonly<Record<string, string>> = {
  color: "g:color",
  colour: "g:color",
  size: "g:size",
  material: "g:material",
  pattern: "g:pattern",
};

/**
 * Feed options. Pinterest's ingestion fails on google_product_category
 * (alert 163 in its feed checker, every daily ingestion failed after the
 * field was added on 4 Dec 2026), so the Pinterest feed leaves it out.
 */
export interface FeedOptions {
  readonly googleCategory?: boolean;
}

function renderItem(item: FeedItem, market: Market, options: FeedOptions): string {
  const [image, ...additional] = item.images;
  const lines = [
    element("g:id", item.id),
    ...(item.groupId ? [element("g:item_group_id", item.groupId)] : []),
    element("title", item.title),
    element("description", item.description),
    element("link", item.link),
    ...(image ? [element("g:image_link", image)] : []),
    ...additional
      .slice(0, MAX_ADDITIONAL_IMAGES)
      .map((url) => element("g:additional_image_link", url)),
    element("g:price", formatPrice(item.price)),
    element("g:availability", "in_stock"),
    element("g:condition", "new"),
    element("g:identifier_exists", "no"),
    ...(item.googleCategory && options.googleCategory !== false
      ? [element("g:google_product_category", item.googleCategory)]
      : []),
    element("g:product_type", item.productType),
    ...Object.entries(item.options).flatMap(([name, value]) => {
      const attribute = OPTION_ATTRIBUTES[name.toLowerCase()];
      return attribute ? [element(attribute, value)] : [];
    }),
    ...Object.entries(item.attributes).map(([name, value]) => element(name, value)),
    // Shipping is included in the price: no extra charge to this country.
    `<g:shipping>${element("g:country", market)}${element("g:price", `0.00 ${item.price.currency}`)}</g:shipping>`,
  ];
  return `<item>\n${lines.map((line) => `  ${line}`).join("\n")}\n</item>`;
}

function productItems(
  product: Product,
  price: Money,
  productType: string,
): FeedItem[] {
  const title = FEED_TITLES[product.slug] ?? product.name;
  const base = {
    title,
    description: product.description.join(" ") || product.shortDescription,
    link: absoluteUrl(`/products/${product.slug}`),
    images: product.images.map(imageUrl),
    price,
    productType,
    googleCategory: GOOGLE_CATEGORIES[product.slug],
    attributes: PRODUCT_ATTRIBUTES[product.slug] ?? {},
  };
  const variants = product.variants ?? [];
  // One item per variant only when the variants differ by option values;
  // otherwise the product is a single item. Checkout charges the product's
  // market price for every variant, so the feed uses that price too.
  const distinct =
    variants.length > 1 &&
    new Set(variants.map((variant) => JSON.stringify(variant.options))).size ===
      variants.length;
  if (!distinct) {
    return [{ ...base, id: product.id, options: {} }];
  }
  return variants.map((variant) => ({
    ...base,
    id: `${product.id}-${variant.id}`,
    groupId: product.id,
    title: `${title} - ${variant.name}`,
    options: variant.options,
  }));
}

/** Builds the RSS 2.0 Merchant Center feed for one market. */
export async function buildMerchantFeed(
  market: Market,
  options: FeedOptions = {},
): Promise<string> {
  const [collections, products] = await Promise.all([
    getCollections(),
    getProducts(),
  ]);
  const collectionNames = new Map(collections.map((c) => [c.slug, c.name]));

  const items = products.filter(isIndexableProduct).flatMap((product) => {
    const price = feedPrice(product, market);
    if (!price) return [];
    const productType = collectionNames.get(product.category) ?? product.category;
    return productItems(product, price, productType).map((item) =>
      renderItem(item, market, options),
    );
  });

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:g="${GOOGLE_NS}">`,
    `<channel>`,
    element("title", `${site.name} (${market})`),
    element("link", site.url),
    element("description", site.description),
    ...items,
    `</channel>`,
    `</rss>`,
    "",
  ].join("\n");
}

/** The feed as an HTTP response with XML content type and cache headers. */
export async function merchantFeedResponse(
  market: Market,
  options: FeedOptions = {},
): Promise<Response> {
  return new Response(await buildMerchantFeed(market, options), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      // Merchant Center fetches at most daily; an hour keeps edge copies fresh.
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
