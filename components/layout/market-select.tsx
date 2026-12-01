"use client";

import { useId } from "react";
import { setMarket, useMarket } from "@/lib/market-store";
import { MARKETS, isMarket } from "@/lib/markets";
import { cn } from "@/lib/cn";

/** "Ship to" country choice. Prices across the site follow it. */
export function MarketSelect({
  className,
  label = "Ship to",
}: {
  className?: string;
  label?: string;
}) {
  const id = useId();
  const market = useMarket();
  return (
    <div className={cn("flex items-center gap-2 text-sm", className)}>
      <label htmlFor={id} className="text-muted">
        {label}
      </label>
      <select
        id={id}
        value={market}
        onChange={(event) => {
          if (isMarket(event.target.value)) setMarket(event.target.value);
        }}
        className="h-9 rounded-full border border-line-strong bg-transparent pl-3 pr-8 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        {MARKETS.map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
