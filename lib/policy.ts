/**
 * The store's customer promises in one place, so the trust bar, product
 * pages, checkout and order confirmation all say exactly what the shipping
 * and returns pages say. Change a promise here and on those pages together.
 */
import type { Market } from "./markets";

/** Business days from payment to dispatch (shipping page). */
export const DISPATCH_BUSINESS_DAYS = 3;

/** Supplier delivery estimates after dispatch, in business days (shipping page). */
export const DELIVERY_ESTIMATE: Readonly<Record<Market, string>> = {
  US: "7–15",
  AU: "8–15",
};

/** Days after delivery to report a damaged, faulty or wrong item (returns page). */
export const DAMAGE_CLAIM_DAYS = 30;

/** Days after dispatch before a missing parcel is refunded or replaced (returns page). */
export const LOST_PARCEL_DAYS = 45;

export const MARKET_NAMES: Readonly<Record<Market, string>> = {
  US: "the United States",
  AU: "Australia",
};
