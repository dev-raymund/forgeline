/** Countries we sell to. Prices are in USD for every market. */
export type Market = "US" | "AU";

export const MARKETS: readonly { readonly code: Market; readonly label: string }[] = [
  { code: "US", label: "United States" },
  { code: "AU", label: "Australia" },
];

export const DEFAULT_MARKET: Market = "US";

export function isMarket(value: unknown): value is Market {
  return value === "US" || value === "AU";
}
