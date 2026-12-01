"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, ButtonLink } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/icons";
import { addToCart, MAX_LINE_QUANTITY, useCartLines } from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import { useMarket } from "@/lib/market-store";
import type { Market } from "@/lib/markets";
import type { Money, ProductImage, ProductVariant } from "@/lib/types";

const stepperButton =
  "h-full w-11 text-lg transition-colors hover:bg-surface disabled:text-line-strong disabled:hover:bg-transparent";

export function AddToCart({
  productId,
  name,
  image,
  price,
  marketPrices,
  variants,
}: {
  productId: string;
  name: string;
  image?: ProductImage;
  price?: Money;
  marketPrices?: Partial<Record<Market, Money>>;
  variants: readonly Pick<ProductVariant, "id" | "name" | "options">[];
}) {
  const groupName = useId();
  const quantityId = useId();
  const [variantId, setVariantId] = useState<string | null>(variants[0]?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [addedQuantity, setAddedQuantity] = useState(0);

  const selected = variants.find((variant) => variant.id === variantId);
  const optionLabel = variants.length > 0 ? Object.keys(variants[0].options).join(" / ") : "";

  return (
    <div className="space-y-6">
      {variants.length > 0 && (
        <fieldset>
          <legend className="text-sm font-medium">
            {optionLabel || "Option"}
            {selected && <span className="font-normal text-muted">: {selected.name}</span>}
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {variants.map((variant) => (
              <label key={variant.id} className="cursor-pointer">
                <input
                  type="radio"
                  name={groupName}
                  value={variant.id}
                  checked={variant.id === variantId}
                  onChange={() => setVariantId(variant.id)}
                  className="peer sr-only"
                />
                <span className="inline-flex h-10 min-w-12 items-center justify-center rounded-full border border-line-strong px-4 text-sm transition-colors hover:border-foreground peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-cream peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground">
                  {variant.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex h-12 items-center rounded-full border border-line-strong">
          <button
            type="button"
            className={`${stepperButton} rounded-l-full`}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <label htmlFor={quantityId} className="sr-only">
            Quantity
          </label>
          <output id={quantityId} aria-live="polite" className="w-8 text-center text-sm tabular-nums">
            {quantity}
          </output>
          <button
            type="button"
            className={`${stepperButton} rounded-r-full`}
            onClick={() => setQuantity((q) => Math.min(MAX_LINE_QUANTITY, q + 1))}
            disabled={quantity >= MAX_LINE_QUANTITY}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <Button
          variant="accent"
          size="lg"
          className="flex-1"
          onClick={() => {
            addToCart(productId, variantId, quantity);
            setAddedQuantity(quantity);
            setDrawerOpen(true);
          }}
        >
          Add to cart
        </Button>
      </div>

      {drawerOpen && (
        <AddedDrawer
          name={name}
          image={image}
          price={price}
          marketPrices={marketPrices}
          quantity={addedQuantity}
          onClose={() => setDrawerOpen(false)}
        />
      )}
    </div>
  );
}

/** Slide-over confirming what was added, with the cart total and a path to checkout. */
function AddedDrawer({
  name,
  image,
  price,
  marketPrices,
  quantity,
  onClose,
}: {
  name: string;
  image?: ProductImage;
  price?: Money;
  marketPrices?: Partial<Record<Market, Money>>;
  quantity: number;
  onClose: () => void;
}) {
  const market = useMarket();
  const lines = useCartLines();
  const panelRef = useRef<HTMLDivElement>(null);
  const unit = marketPrices?.[market] ?? price;
  const itemCount = lines.reduce((total, line) => total + line.quantity, 0);

  // Keep the latest onClose without re-running the focus effect on each render
  // (which would pull focus back to the panel and lose the opener to restore).
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      // The dialog is modal: keep Tab and Shift+Tab inside the panel.
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, []);

  // Rendered at the document root so no parent layout (sticky columns,
  // transforms) can clip it or place it under the header.
  return createPortal(
    <div className="fixed inset-0 z-[100]">
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 bg-foreground/30 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="added-title"
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-background shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <p id="added-title" className="flex items-center gap-2 font-medium">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-foreground text-cream">
              <CheckIcon className="size-3.5" />
            </span>
            Added to your cart
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-3 py-1 text-sm text-muted transition-colors hover:text-foreground"
          >
            Close
          </button>
        </div>
        <div className="flex gap-4 px-6 py-6">
          <div className="relative size-24 shrink-0 overflow-hidden rounded-md bg-surface">
            {image && (
              <Image src={image.src} alt={image.alt} fill sizes="96px" className="object-cover" />
            )}
          </div>
          <div className="min-w-0">
            <p className="font-medium">{name}</p>
            <p className="mt-1 text-sm text-muted">Quantity {quantity}</p>
            {unit && (
              <p className="mt-1 text-sm tabular-nums">{formatMoney({ ...unit, amount: unit.amount * quantity })}</p>
            )}
          </div>
        </div>
        <div className="mt-auto space-y-3 border-t border-line px-6 py-6">
          <p className="text-sm text-muted">
            {itemCount} {itemCount === 1 ? "item" : "items"} in your cart · shipping included
          </p>
          <ButtonLink href="/checkout" variant="accent" size="lg" className="w-full">
            Checkout
          </ButtonLink>
          <ButtonLink href="/cart" variant="secondary" size="lg" className="w-full">
            View cart
          </ButtonLink>
          <button
            type="button"
            onClick={onClose}
            className="w-full pt-1 text-center text-sm text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            Continue shopping
          </button>
          <p className="pt-2 text-center text-xs text-muted">
            <Link href="/returns" className="underline underline-offset-4">
              Returns and refunds
            </Link>{" "}
            ·{" "}
            <Link href="/shipping" className="underline underline-offset-4">
              Shipping
            </Link>
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
