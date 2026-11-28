"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { MarketSelect } from "@/components/layout/market-select";
import { ProductMedia } from "@/components/product/product-media";
import { ProductPrice } from "@/components/product/product-price";
import { ButtonLink } from "@/components/ui/button";
import { LockIcon } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { MAX_LINE_QUANTITY, removeFromCart, setLineQuantity, useHydrated } from "@/lib/cart";
import type { CartCatalogEntry } from "@/lib/types";
import { OrderTotals } from "./order-totals";
import { useCartItems } from "./use-cart-items";

const stepperButton =
  "h-full w-10 text-lg transition-colors hover:bg-surface disabled:text-line-strong disabled:hover:bg-transparent";

export function CartView({
  catalog,
  checkoutEnabled,
}: {
  catalog: readonly CartCatalogEntry[];
  /** True only when checkout is switched on for this deployment. */
  checkoutEnabled: boolean;
}) {
  const hydrated = useHydrated();
  const { market, items, itemCount, subtotal } = useCartItems(catalog);
  const regionRef = useRef<HTMLDivElement>(null);
  const [announcement, setAnnouncement] = useState("");

  if (!hydrated) {
    return (
      <div role="status" aria-label="Loading cart" className="space-y-4 py-10">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  // Removing a line deletes the focused button, so keep focus in the cart
  // region and announce what happened.
  const remove = (productId: string, variantId: string | null, label: string) => {
    removeFromCart(productId, variantId);
    setAnnouncement(`Removed ${label} from your cart.`);
    regionRef.current?.focus();
  };

  let content: ReactNode;

  if (items.length === 0) {
    content = (
      <div className="py-16 text-center md:py-24">
        <p className="text-lg font-medium">Your cart is empty.</p>
        <p className="mt-2 text-sm text-muted">
          Browse the collections to find something useful.
        </p>
        <ButtonLink href="/shop" className="mt-8">
          Shop all
        </ButtonLink>
      </div>
    );
  } else {
    content = (
      <div className="grid gap-12 py-10 lg:grid-cols-12 lg:gap-16">
        <section aria-labelledby="cart-items" className="lg:col-span-8">
          <h2 id="cart-items" className="sr-only">
            Items in your cart
          </h2>
          <ul role="list" className="divide-y divide-line border-y border-line">
            {items.map(({ line, product, variant, unitPrice }) => {
              const label = variant
                ? `${product.name}, ${variant.name}`
                : product.name;
              return (
                <li
                  key={`${line.productId}:${line.variantId ?? ""}`}
                  className="flex gap-4 py-6 sm:gap-6"
                >
                  <Link
                    href={`/products/${product.slug}`}
                    className="w-20 shrink-0 sm:w-28"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <ProductMedia
                      image={product.image}
                      name={product.name}
                      sizes="112px"
                      decorative
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-muted">
                        {product.collectionName}
                      </p>
                      <Link
                        href={`/products/${product.slug}`}
                        className="mt-1 block text-sm font-medium underline-offset-4 hover:underline"
                      >
                        {product.name}
                      </Link>
                      {variant && (
                        <p className="mt-1 text-sm text-muted">{variant.name}</p>
                      )}
                      <ProductPrice price={unitPrice} className="mt-1 text-sm" />
                    </div>

                    <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:justify-between">
                      <div className="inline-flex h-10 items-center rounded-md border border-line-strong">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${label}`}
                          disabled={line.quantity <= 1}
                          onClick={() =>
                            setLineQuantity(line.productId, line.variantId, line.quantity - 1)
                          }
                          className={stepperButton}
                        >
                          −
                        </button>
                        <output
                          aria-label={`Quantity of ${label}`}
                          className="w-8 text-center text-sm tabular-nums"
                        >
                          {line.quantity}
                        </output>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${label}`}
                          disabled={line.quantity >= MAX_LINE_QUANTITY}
                          onClick={() =>
                            setLineQuantity(line.productId, line.variantId, line.quantity + 1)
                          }
                          className={stepperButton}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(line.productId, line.variantId, label)}
                        className="py-2 text-sm text-muted underline underline-offset-4 transition-colors hover:text-foreground"
                      >
                        Remove<span className="sr-only"> {label}</span>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <aside aria-labelledby="cart-summary" className="lg:col-span-4">
          <div className="rounded-lg border border-line bg-surface/60 p-6 lg:sticky lg:top-24">
            <h2 id="cart-summary" className="text-base font-medium">
              Order summary
            </h2>
            <MarketSelect className="mt-4 justify-between" />
            <div className="mt-2">
              <OrderTotals itemCount={itemCount} subtotal={subtotal} market={market} />
            </div>
            {checkoutEnabled && subtotal ? (
              <ButtonLink href="/checkout" variant="accent" size="lg" className="mt-6 w-full">
                <LockIcon className="size-4" />
                Checkout
              </ButtonLink>
            ) : (
              <p className="mt-6 rounded-md bg-background p-4 text-xs leading-relaxed text-muted">
                Checkout is not available right now. Your cart is saved in this browser.
              </p>
            )}
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted">
              <LockIcon className="size-3.5" />
              Secure payment with PayPal or card
            </p>
          </div>
        </aside>
      </div>
    );
  }

  return (
    <div ref={regionRef} tabIndex={-1} className="outline-none">
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {content}
    </div>
  );
}
