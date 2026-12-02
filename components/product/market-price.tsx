"use client";

import { formatMoney } from "@/lib/format";
import { useMarket } from "@/lib/market-store";
import type { Market } from "@/lib/markets";
import type { Money } from "@/lib/types";

/**
 * The price for the shopper's chosen delivery country. Renders the US price on
 * the server and switches after hydration if the shopper chose Australia.
 */
export function MarketPrice({
  price,
  marketPrices,
  className,
  as: Tag = "p",
}: {
  as?: "p" | "span";
  price?: Money;
  marketPrices?: Partial<Record<Market, Money>>;
  className?: string;
}) {
  const market = useMarket();
  const value = marketPrices?.[market] ?? price;
  return (
    <Tag className={className}>
      {value ? (
        <span className="tabular-nums">{formatMoney(value)}</span>
      ) : (
        <span className="text-muted">Price coming soon</span>
      )}
    </Tag>
  );
}
