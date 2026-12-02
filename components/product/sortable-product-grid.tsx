"use client";

import { useId, useState } from "react";
import { Select } from "@/components/ui/select";
import { formatCount } from "@/lib/format";
import { useMarket } from "@/lib/market-store";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";
import { productGridClass } from "./product-grid-class";

type Sort = "featured" | "price-asc" | "price-desc";

const SORTS: readonly { value: Sort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

/**
 * Product grid with a sort control. `products` arrive in "Featured" order;
 * price sorts use the price for the shopper's chosen country.
 */
export function SortableProductGrid({
  products,
  collectionNames,
}: {
  products: readonly Product[];
  /** Collection name per product category; omit to hide the label. */
  collectionNames?: Readonly<Record<string, string>>;
}) {
  const id = useId();
  const market = useMarket();
  const [sort, setSort] = useState<Sort>("featured");

  const priceOf = (product: Product) =>
    (product.marketPrices?.[market] ?? product.price)?.amount ?? Infinity;
  const sorted =
    sort === "featured"
      ? products
      : [...products].sort((a, b) =>
          sort === "price-asc" ? priceOf(a) - priceOf(b) : priceOf(b) - priceOf(a),
        );

  return (
    <>
      <div className="flex items-center justify-between gap-4 py-5">
        <p className="text-sm font-medium text-muted" aria-live="polite">
          {formatCount(products.length, "product")}
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor={id} className="text-sm font-medium text-muted">
            Sort by
          </label>
          <Select
            id={id}
            size="sm"
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
          >
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>
      {sorted.length === 0 ? (
        <p className="rounded-lg border border-line bg-surface px-6 py-12 text-center text-sm text-muted">
          No products are available here yet.
        </p>
      ) : (
        <ul role="list" className={productGridClass}>
          {sorted.map((product) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                collectionName={collectionNames?.[product.category]}
                headingLevel="h2"
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
