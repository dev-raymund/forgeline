"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clearCart, type CartLine } from "@/lib/cart";
import type { Market } from "@/lib/markets";

interface PayPalButtons {
  render(container: HTMLElement): Promise<void>;
  close(): Promise<void>;
}

interface PayPalNamespace {
  Buttons(options: {
    style?: Record<string, string | number>;
    createOrder: () => Promise<string>;
    onApprove: (data: { orderID: string }) => Promise<void>;
    onError: (error: unknown) => void;
    onCancel?: () => void;
  }): PayPalButtons;
}

declare global {
  interface Window {
    paypal?: PayPalNamespace;
  }
}

const SDK_ID = "paypal-sdk";

function loadSdk(clientId: string): Promise<PayPalNamespace> {
  if (window.paypal) return Promise.resolve(window.paypal);
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(SDK_ID) as HTMLScriptElement | null;
    const script = existing ?? document.createElement("script");
    const done = () => (window.paypal ? resolve(window.paypal) : reject(new Error("PayPal failed to load")));
    script.addEventListener("load", done, { once: true });
    script.addEventListener("error", () => reject(new Error("PayPal failed to load")), { once: true });
    if (!existing) {
      script.id = SDK_ID;
      script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=USD&intent=capture&components=buttons`;
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

async function post<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json()) as T & { error?: string };
  if (!response.ok) throw new Error(data.error ?? "Something went wrong.");
  return data;
}

function initialStatus(): Status {
  const params = new URLSearchParams(window.location.search);
  if (!params.get("token") || !params.get("paypal")) return { kind: "idle" };
  return params.get("paypal") === "return" && params.get("PayerID")
    ? { kind: "processing" }
    : { kind: "error", message: "Payment cancelled. You have not been charged." };
}

type Status =
  | { kind: "idle" }
  | { kind: "processing" }
  | { kind: "error"; message: string };

export function PayPalCheckout({
  clientId,
  lines,
  market,
  onPaid,
}: {
  clientId: string;
  lines: readonly CartLine[];
  market: Market;
  /** Called once the payment is captured; the parent shows the confirmation. */
  onPaid: (orderId: string) => void;
}) {
  const onPaidRef = useRef(onPaid);
  useEffect(() => {
    onPaidRef.current = onPaid;
  }, [onPaid]);
  const container = useRef<HTMLDivElement>(null);
  const linesRef = useRef(lines);
  const marketRef = useRef(market);
  const [status, setStatus] = useState<Status>(() => initialStatus());

  useEffect(() => {
    linesRef.current = lines;
    marketRef.current = market;
  }, [lines, market]);

  // PayPal sometimes uses a full-page redirect instead of a popup and returns
  // here with ?paypal=return&token=<order id>&PayerID=...; finish (capture) the
  // payment then. This component only renders in the browser, after hydration.
  const [redirectReturn] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const kind = params.get("paypal");
    if (!token || !kind) return null;
    return { token, approved: kind === "return" && Boolean(params.get("PayerID")) };
  });

  useEffect(() => {
    if (!redirectReturn) return;
    window.history.replaceState(null, "", window.location.pathname);
    if (!redirectReturn.approved) return;
    post<{ orderId: string }>("/api/checkout/capture", { orderId: redirectReturn.token })
      .then(({ orderId }) => {
        onPaidRef.current(orderId);
        clearCart();
      })
      .catch((error: unknown) =>
        setStatus({
          kind: "error",
          message: error instanceof Error ? error.message : "The payment didn't go through.",
        }),
      );
  }, [redirectReturn]);

  useEffect(() => {
    let buttons: PayPalButtons | undefined;
    let cancelled = false;
    loadSdk(clientId)
      .then((paypal) => {
        if (cancelled || !container.current) return;
        buttons = paypal.Buttons({
          style: { layout: "vertical", shape: "pill", label: "pay", height: 44 },
          createOrder: async () => {
            setStatus({ kind: "idle" });
            const { orderId } = await post<{ orderId: string }>("/api/checkout/create", {
              lines: linesRef.current.map((l) => ({ productId: l.productId, quantity: l.quantity })),
              market: marketRef.current,
            });
            return orderId;
          },
          onApprove: async ({ orderID }) => {
            try {
              const { orderId } = await post<{ orderId: string }>("/api/checkout/capture", {
                orderId: orderID,
              });
              onPaidRef.current(orderId);
              clearCart();
            } catch (error) {
              setStatus({
                kind: "error",
                message: error instanceof Error ? error.message : "The payment didn't go through.",
              });
            }
          },
          onError: () =>
            setStatus({
              kind: "error",
              message: "PayPal couldn't start the payment. You have not been charged. Please try again.",
            }),
        });
        return buttons.render(container.current);
      })
      .catch(() => {
        if (!cancelled) {
          setStatus({ kind: "error", message: "PayPal couldn't load. Check your connection and reload the page." });
        }
      });
    return () => {
      cancelled = true;
      void buttons?.close().catch(() => undefined);
    };
  }, [clientId]);

  if (status.kind === "processing") {
    return (
      <p role="status" className="mt-6 rounded-md bg-surface p-4 text-sm">
        Confirming your payment with PayPal…
      </p>
    );
  }

  return (
    <div className="mt-6">
      <p className="mb-3 text-xs leading-relaxed text-muted">
        Pay securely with PayPal or a card through PayPal. Prices include shipping to{" "}
        {market === "AU" ? "Australia" : "the United States"}, and your PayPal delivery address
        must be in that country. By paying you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-4">
          terms
        </Link>
        ; see{" "}
        <Link href="/shipping" className="underline underline-offset-4">
          shipping
        </Link>{" "}
        and{" "}
        <Link href="/returns" className="underline underline-offset-4">
          returns
        </Link>
        .
      </p>
      <div ref={container} />
      {status.kind === "error" && (
        <p role="alert" className="mt-3 text-sm text-accent-ink">
          {status.message}
        </p>
      )}
    </div>
  );
}
