"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { OrderTotals } from "@/components/cart/order-totals";
import { PayPalCheckout } from "@/components/cart/paypal-checkout";
import { useCartItems } from "@/components/cart/use-cart-items";
import { MarketSelect } from "@/components/layout/market-select";
import { ProductMedia } from "@/components/product/product-media";
import { ButtonLink } from "@/components/ui/button";
import { LockIcon, MailIcon, ShieldIcon, TruckIcon } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/lib/cart";
import type { CustomerDetails } from "@/lib/address";
import type { OrderSummary } from "@/lib/checkout";
import { DeliveryForm } from "./delivery-form";
import { usePayPalReturn } from "./paypal-return";
import { formatMoney } from "@/lib/format";
import { saveLastOrder } from "@/lib/last-order";
import {
  DAMAGE_CLAIM_DAYS,
  DELIVERY_ESTIMATE,
  DISPATCH_BUSINESS_DAYS,
  MARKET_NAMES,
} from "@/lib/policy";
import { site } from "@/lib/site";
import type { CartCatalogEntry } from "@/lib/types";

export function CheckoutView({
  catalog,
  paypalClientId,
}: {
  catalog: readonly CartCatalogEntry[];
  /** Set only when checkout is switched on for this deployment. */
  paypalClientId?: string;
}) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { lines, market, items, itemCount, subtotal } = useCartItems(catalog);
  const [customer, setCustomer] = useState<CustomerDetails | null>(null);
  const [revealErrors, setRevealErrors] = useState(false);

  const onPaid = useCallback(
    (summary: OrderSummary) => {
      saveLastOrder(summary);
      router.push("/order/confirmed");
    },
    [router],
  );
  const paypalReturn = usePayPalReturn(onPaid);

  if (paypalReturn.kind === "processing") {
    return (
      <div
        role="status"
        aria-busy="true"
        tabIndex={-1}
        ref={(node) => node?.focus()}
        className="mx-auto max-w-md py-24 text-center outline-none"
      >
        <LockIcon className="mx-auto size-6" />
        <p className="mt-4 font-heading text-lg font-bold">Confirming your payment…</p>
        <p className="mt-2 text-sm text-muted">This takes a few seconds. Please don&apos;t close this page.</p>
      </div>
    );
  }

  const returnNotice =
    paypalReturn.kind === "cancelled"
      ? "Payment cancelled. You have not been charged."
      : paypalReturn.kind === "error"
        ? paypalReturn.message
        : null;

  if (!hydrated) {
    return (
      <div role="status" aria-label="Loading checkout" className="grid gap-8 py-10 lg:grid-cols-2">
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="my-8 rounded-lg border border-line bg-surface px-6 py-14 text-center md:py-20">
        <p className="font-heading text-xl font-bold">Your cart is empty.</p>
        <p className="mt-2 text-sm text-muted">Add something to your cart to check out.</p>
        <ButtonLink href="/shop" variant="accent" size="lg" className="mt-6 font-bold">
          Shop all
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid gap-8 py-8 lg:grid-cols-12 lg:gap-12">
      <div className="space-y-8 lg:col-span-7">
        {returnNotice && (
          <p role="alert" className="rounded-md border border-accent-ink/40 bg-surface p-4 text-sm text-accent-ink">
            {returnNotice}
          </p>
        )}
        <section aria-labelledby="delivery" className="rounded-lg border border-line bg-surface p-5 sm:p-6">
          <h2 id="delivery" className="flex items-center gap-3 text-lg font-bold">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-foreground text-xs text-white">
              1
            </span>
            Contact and delivery
          </h2>
          <MarketSelect className="mt-5" label="Country" />
          <p className="mt-3 text-sm text-muted">
            Ships within {DISPATCH_BUSINESS_DAYS} business days with tracking, then usually arrives
            in {DELIVERY_ESTIMATE[market]} business days.
          </p>
          <div className="mt-6 border-t border-line pt-6">
            <DeliveryForm market={market} onChange={setCustomer} revealErrors={revealErrors} />
          </div>
        </section>

        <section aria-labelledby="payment" className="rounded-lg border border-line bg-surface p-5 sm:p-6">
          <h2 id="payment" className="flex items-center gap-3 text-lg font-bold">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-foreground text-xs text-white">
              2
            </span>
            Payment
          </h2>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted">
            <LockIcon className="size-4 text-foreground" />
            Pay with PayPal or a debit or credit card. Card details go to PayPal, never to us.
          </p>
          <div className="mt-5">
            {!paypalClientId || !subtotal ? (
              <p className="rounded-md bg-sunken p-4 text-sm text-muted">
                Checkout is not available right now. Please try again later.
              </p>
            ) : customer ? (
              <>
                <div className="mb-5 rounded-md bg-sunken p-4 text-sm">
                  <p className="font-medium">Delivering to</p>
                  <p className="mt-1 text-muted">
                    {customer.fullName}, {customer.line1}
                    {customer.line2 ? `, ${customer.line2}` : ""}, {customer.city} {customer.state}{" "}
                    {customer.postcode}, {MARKET_NAMES[market].replace(/^the /, "")}
                  </p>
                </div>
                <PayPalCheckout
                  clientId={paypalClientId}
                  lines={lines}
                  market={market}
                  customer={customer}
                  onPaid={onPaid}
                />
              </>
            ) : (
              <div className="rounded-md border border-dashed border-line-strong p-5 text-sm">
                <p className="text-muted">Complete your contact and delivery details to continue.</p>
                <button
                  type="button"
                  onClick={() => {
                    setRevealErrors(true);
                    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                    document
                      .getElementById("delivery")
                      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
                    // Wait for the errors to render, then focus the first field
                    // that needs attention.
                    window.setTimeout(() => {
                      document
                        .querySelector<HTMLElement>('section[aria-labelledby="delivery"] [aria-invalid="true"]')
                        ?.focus();
                    }, 50);
                  }}
                  className="mt-3 font-medium underline underline-offset-4"
                >
                  Check my details
                </button>
              </div>
            )}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            By paying you agree to our{" "}
            <Link href="/terms" className="underline underline-offset-4">
              terms of sale
            </Link>
            . See{" "}
            <Link href="/shipping" className="underline underline-offset-4">
              shipping
            </Link>
            ,{" "}
            <Link href="/returns" className="underline underline-offset-4">
              returns
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline underline-offset-4">
              privacy
            </Link>
            .
          </p>
        </section>

        <ul className="grid gap-4 text-sm sm:grid-cols-3">
          <li className="flex gap-3">
            <TruckIcon className="mt-0.5 size-5 shrink-0 text-success" />
            <span className="text-muted">
              <span className="block font-semibold text-foreground">Tracked shipping</span>
              Included in every price.
            </span>
          </li>
          <li className="flex gap-3">
            <ShieldIcon className="mt-0.5 size-5 shrink-0 text-success" />
            <span className="text-muted">
              <span className="block font-semibold text-foreground">{DAMAGE_CLAIM_DAYS}-day cover</span>
              Damaged or wrong items replaced or refunded.
            </span>
          </li>
          <li className="flex gap-3">
            <MailIcon className="mt-0.5 size-5 shrink-0 text-success" />
            <span className="text-muted">
              <span className="block font-semibold text-foreground">Help by email</span>
              {site.contactEmail ?? "See our contact page"}
            </span>
          </li>
        </ul>
      </div>

      <aside aria-labelledby="order-summary" className="lg:col-span-5">
        <div className="rounded-lg border border-line bg-surface p-5 sm:p-6 lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between">
            <h2 id="order-summary" className="text-lg font-bold">
              Order summary
            </h2>
            <Link href="/cart" className="text-sm text-muted underline underline-offset-4 hover:text-foreground">
              Edit cart
            </Link>
          </div>
          <ul role="list" className="mt-5 divide-y divide-line border-y border-line">
            {items.map(({ line, product, variant, lineTotal }) => (
              <li key={`${line.productId}:${line.variantId ?? ""}`} className="flex gap-4 py-4">
                <div className="relative w-16 shrink-0">
                  <ProductMedia image={product.image} name={product.name} sizes="64px" decorative inset="inset-1" className="border border-line" />
                  <span className="absolute -right-2 -top-2 inline-flex size-5 items-center justify-center rounded-full bg-foreground text-[0.6875rem] font-bold tabular-nums text-white">
                    {line.quantity}
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold">{product.name}</p>
                    {variant && <p className="text-muted">{variant.name}</p>}
                  </div>
                  <p className="font-semibold tabular-nums">{lineTotal ? formatMoney(lineTotal) : "—"}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-2">
            <OrderTotals itemCount={itemCount} subtotal={subtotal} market={market} />
          </div>
        </div>
      </aside>
    </div>
  );
}
