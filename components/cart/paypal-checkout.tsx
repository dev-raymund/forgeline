"use client";

import { useEffect, useRef, useState } from "react";
import { clearCart, type CartLine } from "@/lib/cart";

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

type Status =
  | { kind: "idle" }
  | { kind: "error"; message: string }
  | { kind: "paid"; orderId: string };

export function PayPalCheckout({
  clientId,
  lines,
}: {
  clientId: string;
  lines: readonly CartLine[];
}) {
  const container = useRef<HTMLDivElement>(null);
  const linesRef = useRef(lines);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  useEffect(() => {
    linesRef.current = lines;
  }, [lines]);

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
            });
            return orderId;
          },
          onApprove: async ({ orderID }) => {
            try {
              const { orderId } = await post<{ orderId: string }>("/api/checkout/capture", {
                orderId: orderID,
              });
              clearCart();
              setStatus({ kind: "paid", orderId });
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

  if (status.kind === "paid") {
    return (
      <div role="status" className="mt-6 rounded-md bg-surface p-4 text-sm leading-relaxed">
        <p className="font-semibold">Thank you. Your payment is complete.</p>
        <p className="mt-1 text-muted">
          Your order reference is <span className="font-mono">{status.orderId}</span>. PayPal has
          emailed you a receipt, and we&apos;ll email you when your order ships.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <p className="mb-3 text-xs leading-relaxed text-muted">
        Pay securely with PayPal or a card through PayPal. Prices include shipping to the United
        States. We currently ship to the United States only.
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
