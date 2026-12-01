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
  readonly options: Readonly<Record<string, string>>;
}

/** Variant option names Google has dedicated attributes for. */
const OPTION_ATTRIBUTES: Readonly<Record<string, string>> = {
  color: "g:color",
  colour: "g:color",
  size: "g:size",
  material: "g:material",
  pattern: "g:pattern",
};

function renderItem(item: FeedItem, market: Market): string {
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
    element("g:product_type", item.productType),
    ...Object.entries(item.options).flatMap(([name, value]) => {
      const attribute = OPTION_ATTRIBUTES[name.toLowerCase()];
      return attribute ? [element(attribute, value)] : [];
    }),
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
  const base = {
    title: product.name,
    description: product.description.join(" ") || product.shortDescription,
    link: absoluteUrl(`/products/${product.slug}`),
    images: product.images.map(imageUrl),
    price,
    productType,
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
    title: `${product.name} - ${variant.name}`,
    options: variant.options,
  }));
}

/** Builds the RSS 2.0 Merchant Center feed for one market. */
export async function buildMerchantFeed(market: Market): Promise<string> {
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
      renderItem(item, market),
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
export async function merchantFeedResponse(market: Market): Promise<Response> {
  return new Response(await buildMerchantFeed(market), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      // Merchant Center fetches at most daily; an hour keeps edge copies fresh.
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
