"use client";

import { useId } from "react";
import { Select } from "@/components/ui/select";
import { setMarket, useMarket } from "@/lib/market-store";
import { MARKETS, isMarket, type Market } from "@/lib/markets";
import { cn } from "@/lib/cn";

const FLAGS: Readonly<Record<Market, string>> = { US: "🇺🇸", AU: "🇦🇺" };

/**
 * Delivery country choice. Prices across the site follow it.
 *
 * - `variant="field"`: a labelled form field (cart, checkout).
 * - `variant="compact"`: the header control, "🇺🇸 US" with a hidden label.
 */
export function MarketSelect({
  className,
  label = "Ship to",
  variant = "field",
}: {
  className?: string;
  label?: string;
  variant?: "field" | "compact";
}) {
  const id = useId();
  const market = useMarket();
  const compact = variant === "compact";

  return (
    <div
      className={cn(
        compact ? "flex items-center" : "flex flex-col gap-1.5 text-sm",
        className,
      )}
    >
      <label htmlFor={id} className={compact ? "sr-only" : "font-medium"}>
        {compact ? "Ship to country" : label}
      </label>
      <Select
        id={id}
        size={compact ? "sm" : "md"}
        value={market}
        onChange={(event) => {
          if (isMarket(event.target.value)) setMarket(event.target.value);
        }}
        className={compact ? "rounded-full border-line bg-surface pl-3" : undefined}
        wrapperClassName={compact ? undefined : "w-full"}
      >
        {MARKETS.map((option) => (
          <option key={option.code} value={option.code}>
            {compact
              ? `${FLAGS[option.code]} ${option.code}`
              : `${FLAGS[option.code]} ${option.label}`}
          </option>
        ))}
      </Select>
    </div>
  );
}
