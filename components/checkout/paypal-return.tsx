"use client";

import { useEffect, useRef, useState } from "react";
import { clearCart } from "@/lib/cart";
import type { OrderSummary } from "@/lib/checkout";

/**
 * PayPal sometimes opens as a full page instead of a popup (phones, blocked
 * popups). It then sends the shopper back to /checkout?paypal=return&token=
 * <order id>&PayerID=..., or ?paypal=cancel. This finishes (captures) the
 * payment on return, independently of the delivery form, which is empty again
 * after the round trip unless the shopper chose to be remembered.
 */
export type PayPalReturnState =
  | { kind: "none" }
  | { kind: "processing" }
  | { kind: "cancelled" }
  | { kind: "error"; message: string };

// Guards against capturing twice (React may run effects twice in development).
const captured = new Set<string>();

export function usePayPalReturn(onPaid: (summary: OrderSummary) => void): PayPalReturnState {
  const [state, setState] = useState<PayPalReturnState>({ kind: "none" });
  const onPaidRef = useRef(onPaid);
  useEffect(() => {
    onPaidRef.current = onPaid;
  }, [onPaid]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const kind = params.get("paypal");
    const token = params.get("token");
    if (!kind) return;
    window.history.replaceState(null, "", window.location.pathname);

    if (kind !== "return" || !token || !params.get("PayerID")) {
      // Deferred so the state change happens outside the effect body. Not
      // cancelled on cleanup: the URL is already cleared, so a re-run of this
      // effect would not set it again.
      window.setTimeout(() => setState({ kind: "cancelled" }), 0);
      return;
    }
    if (captured.has(token)) return;
    captured.add(token);

    window.setTimeout(() => setState({ kind: "processing" }), 0);
    fetch("/api/checkout/capture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: token }),
    })
      .then(async (response) => {
        const data = (await response.json()) as OrderSummary & { error?: string };
        if (!response.ok) throw new Error(data.error ?? "The payment didn't go through.");
        onPaidRef.current(data);
        clearCart();
      })
      .catch((error: unknown) => {
        captured.delete(token);
        setState({
          kind: "error",
          message:
            error instanceof Error
              ? error.message
              : "We couldn't confirm the payment. Please contact us before trying again.",
        });
      });
  }, []);

  return state;
}
