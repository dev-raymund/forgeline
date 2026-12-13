"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { MarketSelect } from "@/components/layout/market-select";
import { ProductMedia } from "@/components/product/product-media";
import { ProductPrice } from "@/components/product/product-price";
import { ButtonLink } from "@/components/ui/button";
import { CheckIcon, LockIcon } from "@/components/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { MAX_LINE_QUANTITY, removeFromCart, setLineQuantity, useHydrated } from "@/lib/cart";
import { DAMAGE_CLAIM_DAYS, MARKET_NAMES } from "@/lib/policy";
import type { CartCatalogEntry } from "@/lib/types";
import { OrderTotals } from "./order-totals";
import { useCartItems } from "./use-cart-items";

const stepperButton =
  "h-full w-11 text-lg transition-colors hover:bg-sunken disabled:text-line-strong disabled:hover:bg-transparent";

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
      <div className="my-8 rounded-lg border border-line bg-surface px-6 py-14 text-center md:py-20">
        <p className="font-heading text-xl font-bold">Your cart is empty.</p>
        <p className="mt-2 text-sm text-muted">
          Every price includes free tracked shipping to the US and Australia.
        </p>
        <ButtonLink href="/shop" variant="accent" size="lg" className="mt-6 font-bold">
          Shop all products
        </ButtonLink>
      </div>
    );
  } else {
    content = (
      <div className="grid gap-8 py-8 lg:grid-cols-12 lg:gap-12">
        <section aria-labelledby="cart-items" className="lg:col-span-8">
          <h2 id="cart-items" className="sr-only">
            Items in your cart
          </h2>
          <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-success">
            <CheckIcon className="size-4" />
            Free tracked shipping to {MARKET_NAMES[market]} is included
          </p>
          {market !== "US" && (
            <p className="mb-3 text-sm text-muted">
              Prices are charged in US dollars. Your bank or PayPal converts them at their rate.
            </p>
          )}
          <ul role="list" className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {items.map(({ line, product, variant, unitPrice }) => {
              const label = variant
                ? `${product.name}, ${variant.name}`
                : product.name;
              return (
                <li
                  key={`${line.productId}:${line.variantId ?? ""}`}
                  className="flex gap-4 p-4 sm:gap-5 sm:p-5"
                >
                  <Link
                    href={`/products/${product.slug}`}
                    className="w-20 shrink-0 sm:w-24"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <ProductMedia
                      image={product.image}
                      name={product.name}
                      sizes="96px"
                      decorative
                      inset="inset-1"
                      className="border border-line"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-muted">
                        {product.collectionName}
                      </p>
                      <Link
                        href={`/products/${product.slug}`}
                        className="mt-0.5 block font-semibold underline-offset-4 hover:underline"
                      >
                        {product.name}
                      </Link>
                      {variant && (
                        <p className="mt-1 text-sm text-muted">{variant.name}</p>
                      )}
                      <ProductPrice price={unitPrice} className="mt-1 text-sm font-semibold" />
                    </div>

                    <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:justify-between">
                      <div className="inline-flex h-11 items-center overflow-hidden rounded-full border border-line-strong">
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
                        className="min-h-11 text-sm text-muted underline underline-offset-4 transition-colors hover:text-foreground"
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
          <div className="rounded-lg border border-line bg-surface p-5 sm:p-6 lg:sticky lg:top-24">
            <h2 id="cart-summary" className="text-lg font-bold">
              Order summary
            </h2>
            <MarketSelect className="mt-4" />
            <div className="mt-2">
              <OrderTotals itemCount={itemCount} subtotal={subtotal} market={market} />
            </div>
            {checkoutEnabled && subtotal ? (
              <ButtonLink href="/checkout" variant="accent" size="lg" className="mt-5 min-h-14 w-full text-lg font-bold">
                <LockIcon className="size-5" />
                Checkout
              </ButtonLink>
            ) : (
              <p className="mt-5 rounded-md bg-sunken p-4 text-xs leading-relaxed text-muted">
                Checkout is not available right now. Your cart is saved in this browser.
              </p>
            )}
            <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <li className="flex items-center gap-2">
                <CheckIcon className="size-4 shrink-0 text-success" />
                Free tracked shipping
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="size-4 shrink-0 text-success" />
                {DAMAGE_CLAIM_DAYS}-day damage cover
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon className="size-4 shrink-0 text-success" />
                Secure payment with PayPal or card
              </li>
            </ul>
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
