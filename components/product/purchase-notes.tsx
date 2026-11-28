"use client";

import Link from "next/link";
import { LockIcon, MailIcon, ShieldIcon, TruckIcon } from "@/components/ui/icons";
import { useMarket } from "@/lib/market-store";
import {
  DAMAGE_CLAIM_DAYS,
  DELIVERY_ESTIMATE,
  DISPATCH_BUSINESS_DAYS,
  MARKET_NAMES,
} from "@/lib/policy";
import { site } from "@/lib/site";

/** "Shipping included to …" under the price, following the chosen country. */
export function ShippingIncluded() {
  const market = useMarket();
  return (
    <p className="mt-1 text-sm text-muted">
      Shipping included to {MARKET_NAMES[market]}.{" "}
      <Link href="/shipping" className="underline underline-offset-4 hover:text-foreground">
        Import duties may apply
      </Link>
    </p>
  );
}

/** The promises a shopper needs at the moment of deciding, all from the store policies. */
export function PurchaseNotes() {
  const market = useMarket();
  const items = [
    {
      icon: TruckIcon,
      title: `Ships within ${DISPATCH_BUSINESS_DAYS} business days`,
      body: `Tracked delivery to ${MARKET_NAMES[market]}, usually ${DELIVERY_ESTIMATE[market]} business days after it ships.`,
    },
    {
      icon: ShieldIcon,
      title: `${DAMAGE_CLAIM_DAYS}-day cover`,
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
      title: "Real support",
      body: site.contactEmail ? `Questions? Email ${site.contactEmail}.` : "Questions? Use our contact page.",
      href: "/contact",
    },
  ];
  return (
    <ul className="mt-8 divide-y divide-line rounded-lg border border-line bg-surface/60">
      {items.map(({ icon: Icon, title, body, href }) => (
        <li key={title} className="flex gap-3.5 px-5 py-4">
          <Icon className="mt-0.5 size-[18px] shrink-0 text-foreground" />
          <div className="text-sm">
            <p className="font-medium text-foreground">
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
