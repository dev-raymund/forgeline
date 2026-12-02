"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
import { trackOrder, type TrackState } from "@/app/(storefront)/track/actions";
import { Button } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { OrderStatus } from "@/lib/order-status";
import type { TrackedOrder } from "@/lib/orders";
import { DELIVERY_ESTIMATE, DISPATCH_BUSINESS_DAYS, MARKET_NAMES } from "@/lib/policy";
import { site } from "@/lib/site";

const inputClass =
  "mt-1.5 block h-12 w-full rounded-md border bg-background px-3.5 text-[0.9375rem] transition-colors placeholder:text-line-strong focus-visible:border-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-foreground";

const INITIAL: TrackState = { values: { orderId: "", email: "" } };

const PROGRESS: readonly OrderStatus[] = ["paid", "ordered_from_supplier", "shipped", "delivered"];

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

function formatDate(iso: string | undefined): string | undefined {
  if (!iso) return undefined;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? undefined : dateFormat.format(date);
}

/** Order reference + email form, and the matching order's progress. */
export function TrackOrder() {
  const [state, formAction, pending] = useActionState(trackOrder, INITIAL);
  const formId = useId();
  const resultRef = useRef<HTMLHeadingElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  // Move focus to the outcome so keyboard and screen reader users hear it.
  useEffect(() => {
    if (state.order) resultRef.current?.focus();
    else if (state.error) errorRef.current?.focus();
    else if (state.fieldErrors?.orderId) document.getElementById(`${formId}-orderId`)?.focus();
    else if (state.fieldErrors?.email) document.getElementById(`${formId}-email`)?.focus();
  }, [state, formId]);

  const field = (
    name: "orderId" | "email",
    label: string,
    hint: string,
    props: { type: string; autoComplete: string; inputMode?: "email" | "text" },
  ) => {
    const id = `${formId}-${name}`;
    const message = state.fieldErrors?.[name];
    return (
      <div>
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <p id={`${id}-hint`} className="mt-0.5 text-xs text-muted">
          {hint}
        </p>
        <input
          id={id}
          name={name}
          required
          type={props.type}
          inputMode={props.inputMode}
          autoComplete={props.autoComplete}
          spellCheck={false}
          defaultValue={state.values[name]}
          aria-invalid={message ? true : undefined}
          aria-describedby={message ? `${id}-hint ${id}-error` : `${id}-hint`}
          className={cn(
            inputClass,
            name === "orderId" && "font-mono uppercase",
            message ? "border-accent-ink" : "border-line-strong",
          )}
        />
        {message && (
          <p id={`${id}-error`} className="mt-1.5 text-sm text-accent-ink">
            {message}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="grid gap-12 py-section lg:grid-cols-12 lg:gap-16">
      <form action={formAction} noValidate className="space-y-5 lg:col-span-5" aria-describedby={`${formId}-intro`}>
        <p id={`${formId}-intro`} className="text-sm text-muted">
          Enter the order reference from your confirmation page or PayPal receipt, and the email
          address you used at checkout.
        </p>
        {field("orderId", "Order reference", "Letters and numbers, for example 1AB23456CD789012E.", {
          type: "text",
          autoComplete: "off",
          inputMode: "text",
        })}
        {field("email", "Email", "The address your receipt was sent to.", {
          type: "email",
          autoComplete: "email",
          inputMode: "email",
        })}
        <div aria-live="assertive" aria-atomic="true">
          {(state.fieldErrors?.orderId || state.fieldErrors?.email) && (
            <p className="sr-only">Please correct the highlighted fields.</p>
          )}
        </div>
        {state.error && (
          <p
            ref={errorRef}
            tabIndex={-1}
            role="alert"
            className="rounded-md border border-accent-ink/40 px-4 py-3 text-sm text-accent-ink outline-none"
          >
            {state.error}
          </p>
        )}
        <Button type="submit" disabled={pending} aria-disabled={pending} className="w-full sm:w-auto">
          {pending ? "Checking…" : "Track order"}
        </Button>
      </form>

      <div className="lg:col-span-7" aria-live="polite">
        {state.order ? (
          <OrderProgress order={state.order} headingRef={resultRef} />
        ) : (
          <div className="rounded-lg border border-line bg-surface/60 p-6 text-sm text-muted">
            <p>
              We send every order within {DISPATCH_BUSINESS_DAYS} business days of payment and add
              tracking here once it ships.
            </p>
            <p className="mt-3">
              Can&apos;t find your reference?{" "}
              <Link href="/contact" className="text-foreground underline underline-offset-4">
                Contact us
              </Link>
              {site.contactEmail ? ` at ${site.contactEmail}` : ""}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function OrderProgress({
  order,
  headingRef,
}: {
  order: TrackedOrder;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const closed = order.status === "refunded" || order.status === "cancelled";
  const reached = PROGRESS.indexOf(order.status);
  const country = MARKET_NAMES[order.market];
  const delivery = DELIVERY_ESTIMATE[order.market].replace("–", " to ");

  const steps: { status: OrderStatus; title: string; body: ReactNode }[] = [
    {
      status: "paid",
      title: "Payment received",
      body: `Placed ${formatDate(order.createdAt) ?? ""}. We send every order within ${DISPATCH_BUSINESS_DAYS} business days of payment.`,
    },
    {
      status: "ordered_from_supplier",
      title: "Sent to our fulfilment partner",
      body: "Your order has been placed with our fulfilment partner, who packs and sends it.",
    },
    {
      status: "shipped",
      title: "Shipped",
      body:
        reached >= 2 ? (
          <>
            {order.shippedAt ? `Sent ${formatDate(order.shippedAt)}. ` : ""}
            {order.carrier ? `Carrier: ${order.carrier}. ` : ""}
            {order.trackingNumber ? (
              <>
                Tracking number <span className="font-mono text-foreground">{order.trackingNumber}</span>
                {order.trackingUrl ? (
                  <>
                    {" · "}
                    <a
                      href={order.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground underline underline-offset-4"
                    >
                      Track with the carrier<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </>
                ) : null}
                .{" "}
              </>
            ) : null}
            Our partners estimate delivery at about {delivery} business days to {country} after
            dispatch.
          </>
        ) : (
          `Tracking details appear here once your order ships. Our partners estimate delivery at about ${delivery} business days to ${country} after dispatch.`
        ),
    },
    {
      status: "delivered",
      title: "Delivered",
      body: reached >= 3 ? "Your order has been delivered." : `Tracked delivery to ${country}.`,
    },
  ];

  return (
    <section aria-labelledby="track-result" className="rounded-lg border border-line bg-surface/60 p-6">
      <h2
        id="track-result"
        ref={headingRef}
        tabIndex={-1}
        className="text-base font-medium outline-none"
      >
        Order <span className="font-mono">{order.id}</span>
      </h2>

      {closed ? (
        <p className="mt-4 text-sm">
          {order.status === "refunded"
            ? "This order has been refunded."
            : "This order has been cancelled."}{" "}
          Questions?{" "}
          <Link href="/contact" className="underline underline-offset-4">
            Contact us
          </Link>{" "}
          with your order reference.
        </p>
      ) : (
        <ol className="mt-5">
          {steps.map((step, index) => {
            const done = index <= reached;
            const current = index === reached;
            return (
              <li
                key={step.status}
                className="relative flex gap-4 pb-7 last:pb-0"
                aria-current={current ? "step" : undefined}
              >
                {index < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-3 top-7 h-[calc(100%-1.5rem)] w-px",
                      index < reached ? "bg-foreground" : "bg-line-strong",
                    )}
                  />
                )}
                <span
                  className={cn(
                    "relative inline-flex size-6 shrink-0 items-center justify-center rounded-full",
                    done
                      ? "bg-foreground text-white"
                      : "border border-line-strong bg-background text-xs tabular-nums text-muted",
                  )}
                >
                  {done ? <CheckIcon className="size-3.5" /> : index + 1}
                </span>
                <div className="text-sm">
                  <p className={cn("font-medium", !done && "text-muted")}>
                    {step.title}
                    <span className="sr-only">{done ? " (done)" : " (not yet)"}</span>
                  </p>
                  <p className="mt-0.5 text-muted">{step.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {order.items.length > 0 && (
        <>
          <h3 className="mt-8 text-sm font-medium">Items</h3>
          <ul className="mt-2 divide-y divide-line border-y border-line text-sm">
            {order.items.map((item, index) => (
              <li key={`${item.name}-${index}`} className="py-2.5">
                {item.name} <span className="text-muted">× {item.quantity}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
