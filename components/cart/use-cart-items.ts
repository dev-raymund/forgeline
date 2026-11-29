"use client";

import { useCartLines } from "@/lib/cart";
import { useMarket } from "@/lib/market-store";
import { multiplyMoney, sumMoney } from "@/lib/money";
import type { CartCatalogEntry, Money } from "@/lib/types";

/**
 * Cart lines joined with catalog data and priced for the chosen delivery
 * country. Shared by the cart and checkout so both always show the same
 * numbers. The server re-prices every order; these are for display only.
 */
export function useCartItems(catalog: readonly CartCatalogEntry[]) {
  const lines = useCartLines();
  const market = useMarket();
  const byId = new Map(catalog.map((entry) => [entry.id, entry]));

  const items = lines.flatMap((line) => {
    const product = byId.get(line.productId);
    if (!product) return [];
    const variant = product.variants.find((v) => v.id === line.variantId);
    const unitPrice: Money | undefined =
      variant?.price ?? product.marketPrices?.[market] ?? product.price;
    const lineTotal = unitPrice ? multiplyMoney(unitPrice, line.quantity) : undefined;
    return [{ line, product, variant, unitPrice, lineTotal }];
  });

  const itemCount = items.reduce((total, item) => total + item.line.quantity, 0);
  const allPriced = items.every((item) => item.lineTotal !== undefined);
  const subtotal =
    items.length > 0 && allPriced
      ? sumMoney(items.map((item) => item.lineTotal as Money))
      : undefined;

  return { lines, market, items, itemCount, subtotal };
}
