"use server";

import { getOrderForCustomer, ORDER_ID_PATTERN, type TrackedOrder } from "@/lib/orders";
import { ordersDb } from "@/lib/worker-env";

export interface TrackState {
  values: { orderId: string; email: string };
  fieldErrors?: { orderId?: string; email?: string };
  /** A problem with the lookup as a whole (never says which field was wrong). */
  error?: string;
  order?: TrackedOrder;
}

const NOT_FOUND =
  "We couldn't find that order. Check the order reference and the email address you used at checkout, then try again.";
const UNAVAILABLE =
  "Order tracking isn't available right now. Please try again later, or email us with your order reference.";

/** Looks up one order by reference and email. Never lists orders. */
export async function trackOrder(_previous: TrackState, formData: FormData): Promise<TrackState> {
  const orderId = String(formData.get("orderId") ?? "").trim().toUpperCase().slice(0, 64);
  const email = String(formData.get("email") ?? "").trim().slice(0, 200);
  const values = { orderId, email };

  const fieldErrors: TrackState["fieldErrors"] = {};
  if (!orderId) fieldErrors.orderId = "Enter your order reference.";
  else if (!ORDER_ID_PATTERN.test(orderId)) {
    fieldErrors.orderId = "Enter the order reference exactly as shown on your confirmation.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    fieldErrors.email = "Enter the email address you used at checkout.";
  }
  if (fieldErrors.orderId || fieldErrors.email) return { values, fieldErrors };

  if (!ordersDb()) return { values, error: UNAVAILABLE };
  try {
    const order = await getOrderForCustomer(orderId, email);
    return order ? { values, order } : { values, error: NOT_FOUND };
  } catch (error) {
    console.error("[track] Order lookup failed.", error);
    return { values, error: UNAVAILABLE };
  }
}
