"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/icons";
import type { OrderSummary } from "@/lib/checkout";
import { readLastOrder } from "@/lib/last-order";
import {
  DAMAGE_CLAIM_DAYS,
  DELIVERY_ESTIMATE,
  DISPATCH_BUSINESS_DAYS,
  MARKET_NAMES,
} from "@/lib/policy";
import { site } from "@/lib/site";

function money(value: { currency_code: string; value: string }) {
  const amount = Number(value.value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: value.currency_code }).format(amount)
    : value.value;
}

/** Thank-you page: what was bought, where it goes, and what happens next. */
export function OrderConfirmation() {
  const [order, setOrder] = useState<OrderSummary | null | undefined>(undefined);

  // sessionStorage only exists in the browser, so read it after mount.
  useEffect(() => {
    const id = window.setTimeout(() => setOrder(readLastOrder()), 0);
    return () => window.clearTimeout(id);
  }, []);

  if (order === undefined) return <div className="min-h-96" />;

  const steps = [
    { title: "Order received", body: "Your payment is complete. PayPal has emailed you a receipt." },
    {
      title: `Ships within ${DISPATCH_BUSINESS_DAYS} business days`,
      body: "We pack and send your order from our partner warehouse.",
    },
    {
      title: "Tracking by email",
      body: "As soon as it ships, we email you the tracking number.",
    },
    {
      title: order ? `Delivered in about ${DELIVERY_ESTIMATE[order.market]} business days` : "Delivered",
      body: order ? `Tracked delivery to ${MARKET_NAMES[order.market]}.` : "Tracked delivery to your door.",
    },
  ];

  return (
    <div className="grid gap-8 py-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-7">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-success text-white">
            <CheckIcon className="size-5" />
          </span>
          <p className="text-sm font-medium text-muted">Payment complete</p>
        </div>
        <h1 className="mt-6 text-headline font-extrabold">
          Thank you{order?.shipToName ? `, ${order.shipToName.split(" ")[0]}` : ""}.
        </h1>
        <p className="mt-4 max-w-prose text-base text-muted">
          Your order is confirmed
          {order?.email ? (
            <>
              {" "}and a receipt is on its way to <span className="text-foreground">{order.email}</span>
            </>
          ) : null}
          . Keep your order reference for any questions, and use it with your email to{" "}
          <Link href="/track" className="text-foreground underline underline-offset-4">
            track your order
          </Link>
          .
        </p>
        {order && (
          <p className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-line px-4 py-2 text-sm">
            <span className="text-muted">Order reference</span>
            <span className="font-mono font-medium">{order.orderId}</span>
          </p>
        )}

        <h2 className="mt-12 text-lg font-bold">What happens next</h2>
        <ol className="mt-5 space-y-0">
          {steps.map((step, index) => (
            <li key={step.title} className="relative flex gap-4 pb-7 last:pb-0">
              {index < steps.length - 1 && (
                <span aria-hidden="true" className="absolute left-3 top-7 h-[calc(100%-1.5rem)] w-px bg-line-strong" />
              )}
              <span
                className={
                  index === 0
                    ? "relative inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-white"
                    : "relative inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-line-strong bg-background text-xs tabular-nums text-muted"
                }
              >
                {index === 0 ? <CheckIcon className="size-3.5" /> : index + 1}
              </span>
              <div className="text-sm">
                <p className="font-medium">{step.title}</p>
                <p className="mt-0.5 text-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/shop" variant="accent" className="font-bold">Continue shopping</ButtonLink>
          <ButtonLink href="/track" variant="secondary">
            Track my order
          </ButtonLink>
          <ButtonLink href="/contact" variant="secondary">
            Contact us
          </ButtonLink>
        </div>
      </div>

      <aside className="lg:col-span-5">
        <div className="rounded-lg border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-lg font-bold">Your order</h2>
          {order && order.items.length > 0 ? (
            <>
              <ul className="mt-4 divide-y divide-line border-y border-line text-sm">
                {order.items.map((item) => (
                  <li key={item.name} className="flex justify-between gap-4 py-3">
                    <span>
                      {item.name} <span className="text-muted">× {item.quantity}</span>
                    </span>
                    <span className="tabular-nums">
                      {money({
                        currency_code: item.unitPrice.currency_code,
                        value: String(Number(item.unitPrice.value) * item.quantity),
                      })}
                    </span>
                  </li>
                ))}
              </ul>
              <dl className="mt-2 text-sm">
                <div className="flex justify-between py-2">
                  <dt className="text-muted">Shipping to {MARKET_NAMES[order.market]}</dt>
                  <dd>Included</dd>
                </div>
                <div className="flex justify-between py-2 text-base font-medium">
                  <dt>Total paid</dt>
                  <dd className="tabular-nums">{money(order.total)}</dd>
                </div>
              </dl>
              {order.shipToName && (
                <div className="mt-4 border-t border-line pt-4 text-sm">
                  <p className="font-medium">Delivering to</p>
                  <address className="mt-1 not-italic text-muted">
                    {order.shipToName}
                    {(order.shipToAddress ?? []).map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                    <span className="block">{MARKET_NAMES[order.market].replace(/^the /, "")}</span>
                  </address>
                </div>
              )}
            </>
          ) : (
            <p className="mt-4 text-sm text-muted">
              Your order details are in the PayPal receipt sent to your email.
            </p>
          )}
          <p className="mt-6 text-xs leading-relaxed text-muted">
            Something wrong with your order? You have {DAMAGE_CLAIM_DAYS} days from delivery to tell
            us about a damaged, faulty or wrong item.{" "}
            <Link href="/returns" className="underline underline-offset-4">
              Returns and refunds
            </Link>
            {site.contactEmail ? ` · ${site.contactEmail}` : ""}
          </p>
        </div>
      </aside>
    </div>
  );
}
