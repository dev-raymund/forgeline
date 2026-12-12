import { DELIVERY_ESTIMATE, DISPATCH_BUSINESS_DAYS } from "./policy";
import { parseBusinessDayRange } from "./delivery";
import { site } from "./site";
import type { Product } from "./types";

/** Minor units (cents) to a decimal string, using integer arithmetic only. */
export function decimalPrice(amount: number): string {
  const whole = Math.trunc(amount / 100);
  const cents = Math.abs(amount % 100).toString().padStart(2, "0");
  return `${whole}.${cents}`;
}

/**
 * The returns policy as the returns page states it: damaged, faulty or wrong
 * items are replaced or refunded, but change-of-mind returns are not accepted,
 * so the general return category is "not permitted". Keep in step with
 * app/(storefront)/returns and lib/policy.ts.
 */
export function returnPolicyJsonLd() {
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: ["US", "AU"],
    returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
    url: `${site.url}/returns`,
  };
}

/**
 * Shipping to the US, matching the offer's US price: shipping is included
 * (rate 0), dispatch within DISPATCH_BUSINESS_DAYS, then the carrier estimate.
 */
function usShippingJsonLd() {
  const [minTransit, maxTransit] = parseBusinessDayRange(DELIVERY_ESTIMATE.US);
  const businessDays = { "@type": "QuantitativeValue", unitCode: "DAY" } as const;
  return {
    "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "USD" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: { ...businessDays, minValue: 0, maxValue: DISPATCH_BUSINESS_DAYS },
      transitTime: { ...businessDays, minValue: minTransit, maxValue: maxTransit },
    },
  };
}

/**
 * schema.org Product JSON-LD. Only facts the store states: no ratings,
 * reviews or brand. The offer uses the US price in USD (shipping included),
 * is in stock as in the merchant feed, and carries the US shipping terms and
 * the returns policy. It is omitted when no price is set.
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
            availability: "https://schema.org/InStock",
            itemCondition: "https://schema.org/NewCondition",
            shippingDetails: usShippingJsonLd(),
            hasMerchantReturnPolicy: returnPolicyJsonLd(),
          },
        }
      : {}),
  };
}

/** The store itself: who runs it and how to reach it (home page). */
export function storeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: site.name,
    url: site.url,
    description: site.description,
    ...(site.contactEmail ? { email: site.contactEmail } : {}),
    ...(site.social?.length ? { sameAs: site.social.map((link) => link.href) } : {}),
    hasMerchantReturnPolicy: returnPolicyJsonLd(),
  };
}

/** Serialise for an inline script tag; `<` is escaped to prevent HTML injection. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
