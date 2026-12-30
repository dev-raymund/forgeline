"use client";

import Link from "next/link";
import { CheckIcon, LockIcon, MailIcon, ShieldIcon, TruckIcon } from "@/components/ui/icons";
import { useHydrated } from "@/lib/cart";
import { estimateDeliveryWindow, formatDeliveryDate } from "@/lib/delivery";
import { useMarket } from "@/lib/market-store";
import {
  DAMAGE_CLAIM_DAYS,
  DELIVERY_ESTIMATE,
  DISPATCH_BUSINESS_DAYS,
  MARKET_NAMES,
} from "@/lib/policy";
import { site } from "@/lib/site";

/** "Free tracked shipping to …" under the price, following the chosen country. */
export function ShippingIncluded() {
  const market = useMarket();
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <span className="inline-flex items-center gap-1.5 font-semibold text-success">
        <CheckIcon className="size-4" />
        Free tracked shipping to {MARKET_NAMES[market]}
      </span>
      <Link
        href="/shipping#duties"
        className="text-muted underline underline-offset-4 hover:text-foreground"
      >
        Import duties may apply
      </Link>
      {market !== "US" && (
        <span className="basis-full text-muted">
          Charged in US dollars. Your bank or PayPal converts it at their rate.
        </span>
      )}
    </p>
  );
}

/**
 * "Order today, estimated delivery …", computed in the browser from today's
 * date and the shipping policy. Renders a same-size placeholder on the server
 * so the date never mismatches during hydration.
 */
export function DeliveryEstimate() {
  const market = useMarket();
  const hydrated = useHydrated();
  let range = "";
  if (hydrated) {
    const { start, end } = estimateDeliveryWindow(market);
    range = `${formatDeliveryDate(start, market)} – ${formatDeliveryDate(end, market)}`;
  }
  return (
    <div className="flex gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-sm">
      <TruckIcon className="mt-0.5 size-5 shrink-0 text-success" />
      <p>
        <span className="font-semibold">Order today, estimated delivery </span>
        <span className="font-semibold tabular-nums">{range || "…"}</span>
        <span className="block text-muted">
          Ships within {DISPATCH_BUSINESS_DAYS} business days, then {DELIVERY_ESTIMATE[market]}{" "}
          business days to {MARKET_NAMES[market]}. Estimate only.
        </span>
      </p>
    </div>
  );
}

/** The promises a shopper needs at the moment of deciding, all from the store policies. */
export function PurchaseNotes() {
  const items = [
    {
      icon: ShieldIcon,
      title: `${DAMAGE_CLAIM_DAYS}-day damage cover`,
      body: "Damaged, faulty or wrong item? We replace it or refund you in full.",
      href: "/returns",
    },
    {
      icon: LockIcon,
      title: "Secure checkout with PayPal",
      body: "Pay with PayPal or a card. We never see your card details.",
    },
    {
      icon: MailIcon,
      title: "Real email support",
      body: site.contactEmail ? `Questions? Email ${site.contactEmail}.` : "Questions? Use our contact page.",
      href: "/contact",
    },
  ];
  return (
    <ul className="mt-6 space-y-4">
      {items.map(({ icon: Icon, title, body, href }) => (
        <li key={title} className="flex gap-3">
          <Icon className="mt-0.5 size-5 shrink-0 text-success" />
          <div className="text-sm">
            <p className="font-semibold text-foreground">
              {href ? (
                <Link href={href} className="hover:underline hover:underline-offset-4">
                  {title}
                </Link>
              ) : (
                title
              )}
            </p>
            <p className="mt-0.5 text-muted">{body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
