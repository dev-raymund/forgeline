import Link from "next/link";
import { formatCount, formatMoney } from "@/lib/format";
import type { Market } from "@/lib/markets";
import { MARKET_NAMES } from "@/lib/policy";
import type { Money } from "@/lib/types";

/** Itemised totals used by the cart and checkout. Shipping is included in prices. */
export function OrderTotals({
  itemCount,
  subtotal,
  market,
}: {
  itemCount: number;
  subtotal?: Money;
  market: Market;
}) {
  return (
    <dl className="divide-y divide-line text-sm">
      <div className="flex justify-between py-3">
        <dt className="text-muted">Subtotal ({formatCount(itemCount, "item")})</dt>
        <dd className="tabular-nums">{subtotal ? formatMoney(subtotal) : "—"}</dd>
      </div>
      <div className="flex justify-between py-3">
        <dt className="text-muted">Shipping to {MARKET_NAMES[market]}</dt>
        <dd className="font-medium">Included</dd>
      </div>
      <div className="flex items-baseline justify-between py-4">
        <dt className="text-base font-medium">Total</dt>
        <dd className="text-xl font-medium tabular-nums">
          {subtotal ? formatMoney(subtotal) : "—"}
          <span className="ml-1 text-xs font-normal text-muted">USD</span>
        </dd>
      </div>
      <div className="pt-3 text-xs leading-relaxed text-muted">
        Customs in your country may charge import duties or taxes on delivery; they aren&apos;t
        included.{" "}
        <Link href="/shipping" className="underline underline-offset-4 hover:text-foreground">
          Shipping details
        </Link>
      </div>
    </dl>
  );
}
