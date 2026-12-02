/**
 * Estimated delivery dates, computed in the shopper's browser from the
 * promises in lib/policy.ts: today + dispatch time + the carrier's estimate,
 * counted in business days (Monday to Friday; public holidays not modelled).
 * Always shown as an estimate, never as a guarantee.
 */
import type { Market } from "./markets";
import { DELIVERY_ESTIMATE, DISPATCH_BUSINESS_DAYS } from "./policy";

export function addBusinessDays(from: Date, days: number): Date {
  const date = new Date(from);
  let remaining = days;
  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) remaining -= 1;
  }
  return date;
}

/** "7–15" → [7, 15]. */
export function parseBusinessDayRange(range: string): [number, number] {
  const [min, max] = range.split(/[–-]/).map((part) => Number.parseInt(part, 10));
  return [min, Number.isFinite(max) ? max : min];
}

export function estimateDeliveryWindow(
  market: Market,
  today: Date = new Date(),
): { start: Date; end: Date } {
  const [min, max] = parseBusinessDayRange(DELIVERY_ESTIMATE[market]);
  return {
    start: addBusinessDays(today, DISPATCH_BUSINESS_DAYS + min),
    end: addBusinessDays(today, DISPATCH_BUSINESS_DAYS + max),
  };
}

export function formatDeliveryDate(date: Date, market: Market): string {
  return new Intl.DateTimeFormat(market === "AU" ? "en-AU" : "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}
