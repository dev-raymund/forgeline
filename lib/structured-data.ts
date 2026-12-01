import { site } from "./site";
import type { Product } from "./types";

/** Minor units (cents) to a decimal string, using integer arithmetic only. */
export function decimalPrice(amount: number): string {
  const whole = Math.trunc(amount / 100);
  const cents = Math.abs(amount % 100).toString().padStart(2, "0");
  return `${whole}.${cents}`;
}

/**
 * schema.org Product JSON-LD. Only facts held in the catalog: no ratings,
 * reviews, brand or stock claims, and no availability. The offer uses the US
 * price in USD (shipping included) and is omitted when no price is set.
 */
export function productJsonLd(product: Product) {
  const url = `${site.url}/products/${product.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    url,
    ...(product.sku ? { sku: product.sku } : {}),
    ...(product.images.length > 0
      ? { image: product.images.map((image) => new URL(image.src, site.url).toString()) }
      : {}),
    ...(product.price
      ? {
          offers: {
            "@type": "Offer",
            url,
            price: decimalPrice(product.price.amount),
            priceCurrency: product.price.currency,
          },
        }
      : {}),
  };
}

/** Serialise for an inline script tag; `<` is escaped to prevent HTML injection. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
