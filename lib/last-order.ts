/**
 * Hands the paid order's summary from checkout to the confirmation page in the
 * same browser tab (sessionStorage). Nothing is stored on a server.
 */
import type { OrderSummary } from "./checkout";

const KEY = "forgeline:last-order:v1";

export function saveLastOrder(summary: OrderSummary): void {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(summary));
  } catch {
    // Storage unavailable: the confirmation page falls back to a generic message.
  }
}

export function readLastOrder(): OrderSummary | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as OrderSummary) : null;
  } catch {
    return null;
  }
}
