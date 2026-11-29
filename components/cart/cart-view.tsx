"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ProductMedia } from "@/components/product/product-media";
import { ProductPrice } from "@/components/product/product-price";
import { ButtonLink } from "@/components/ui/button";
import { PayPalCheckout } from "./paypal-checkout";
import { Skeleton } from "@/components/ui/skeleton";
import {
  MAX_LINE_QUANTITY,
  removeFromCart,
  setLineQuantity,
  useCartLines,
  useHydrated,
} from "@/lib/cart";
import { formatCount, formatMoney } from "@/lib/format";
import { setMarket, useMarket } from "@/lib/market-store";
import { MARKETS, isMarket } from "@/lib/markets";
import { multiplyMoney, sumMoney } from "@/lib/money";
import type { CartCatalogEntry, Money } from "@/lib/types";

const stepperButton =
  "h-full w-10 text-lg transition-colors hover:bg-surface disabled:text-line-strong disabled:hover:bg-transparent";

export function CartView({
  catalog,
  paypalClientId,
}: {
  catalog: readonly CartCatalogEntry[];
  /** Set only when checkout is enabled on this deployment. */
  paypalClientId?: string;
}) {
  const hydrated = useHydrated();
  const lines = useCartLines();
  const market = useMarket();
  const regionRef = useRef<HTMLDivElement>(null);
  const [announcement, setAnnouncement] = useState("");
  const [paidOrderId, setPaidOrderId] = useState<string | null>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);

  // The cart view is replaced by the confirmation, so move focus to it.
  useEffect(() => {
    if (paidOrderId) thanksRef.current?.focus();
  }, [paidOrderId]);

  if (paidOrderId) {
    return (
      <div role="status" className="py-16 text-center md:py-24">
        <h2 ref={thanksRef} tabIndex={-1} className="text-lg font-medium outline-none">
          Thank you. Your payment is complete.
        </h2>
        <p className="mx-auto mt-2 max-w-prose text-sm text-muted">
          Your order reference is <span className="font-mono">{paidOrderId}</span>. PayPal has
          emailed you a receipt, and we&apos;ll email you when your order ships.
        </p>
        <ButtonLink href="/shop" className="mt-8">
          Continue shopping
        </ButtonLink>
      </div>
    );
  }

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

  const byId = new Map(catalog.map((entry) => [entry.id, entry]));
  const items = lines.flatMap((line) => {
    const product = byId.get(line.productId);
    if (!product) return [];
    const variant = product.variants.find((v) => v.id === line.variantId);
    const unitPrice: Money | undefined =
      variant?.price ?? product.marketPrices?.[market] ?? product.price;
    return [{ line, product, variant, unitPrice }];
  });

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
    const itemCount = items.reduce((total, item) => total + item.line.quantity, 0);
    const lineTotals = items.map((item) =>
      item.unitPrice ? multiplyMoney(item.unitPrice, item.line.quantity) : undefined,
    );
    const allPriced = lineTotals.every((total) => total !== undefined);
    const subtotal = allPriced
      ? sumMoney(lineTotals.filter((total): total is Money => total !== undefined))
      : undefined;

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
          <div className="rounded-md border border-line p-6 lg:sticky lg:top-24">
            <h2 id="cart-summary" className="text-sm font-medium">
              Summary
            </h2>
            <dl className="mt-4 divide-y divide-line text-sm">
              <div className="flex justify-between py-3">
                <dt className="text-muted">Items</dt>
                <dd className="tabular-nums">{formatCount(itemCount, "item")}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-muted">Subtotal</dt>
                <dd className="text-right">
                  {subtotal ? (
                    <span className="tabular-nums">{formatMoney(subtotal)}</span>
                  ) : (
                    <span className="text-muted">Pricing coming soon</span>
                  )}
                </dd>
              </div>
            </dl>
            <label className="mt-4 flex items-center justify-between gap-4 text-sm">
              <span className="text-muted">Ship to</span>
              <select
                value={market}
                onChange={(event) => {
                  const next = MARKETS.find((m) => m.code === event.target.value);
                  if (next && isMarket(next.code)) {
                    setMarket(next.code);
                    setAnnouncement(`Shipping to ${next.label}. Prices updated.`);
                  }
                }}
                className="rounded-full border border-line-strong bg-background px-3 py-1.5 text-sm"
              >
                {MARKETS.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            {paypalClientId && subtotal ? (
              <PayPalCheckout
                clientId={paypalClientId}
                lines={lines}
                market={market}
                onPaid={setPaidOrderId}
              />
            ) : (
              <p className="mt-6 rounded-md bg-surface p-4 text-xs leading-relaxed text-muted">
                Checkout is not available during the preview. Your cart is saved
                in this browser only.
              </p>
            )}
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
