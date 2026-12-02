"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, ButtonLink } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/icons";
import { addToCart, MAX_LINE_QUANTITY, useCartLines } from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import { useMarket } from "@/lib/market-store";
import type { Market } from "@/lib/markets";
import type { Money, ProductImage, ProductVariant } from "@/lib/types";
import { ProductMedia } from "./product-media";
import { MarketPrice } from "./market-price";

const stepperButton =
  "h-full w-12 text-xl transition-colors hover:bg-sunken disabled:text-line-strong disabled:hover:bg-transparent";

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
  const router = useRouter();
  const groupName = useId();
  const quantityId = useId();
  const actionsRef = useRef<HTMLDivElement>(null);
  const [variantId, setVariantId] = useState<string | null>(variants[0]?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [addedQuantity, setAddedQuantity] = useState(0);
  const [actionsVisible, setActionsVisible] = useState(true);

  const selected = variants.find((variant) => variant.id === variantId);
  const optionLabel = variants.length > 0 ? Object.keys(variants[0].options).join(" / ") : "";

  // Show the mobile buy bar only while the main buttons are off screen.
  useEffect(() => {
    const target = actionsRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setActionsVisible(entry.isIntersecting));
    observer.observe(target);
    // Room at the bottom of the page so the bar never covers the footer.
    document.body.classList.add("pb-24", "lg:pb-0");
    return () => {
      observer.disconnect();
      document.body.classList.remove("pb-24", "lg:pb-0");
    };
  }, []);

  const add = () => {
    addToCart(productId, variantId, quantity);
    setAddedQuantity(quantity);
    setDrawerOpen(true);
  };

  const buyNow = () => {
    addToCart(productId, variantId, quantity);
    router.push("/checkout");
  };

  return (
    <div className="space-y-5">
      {variants.length > 0 && (
        <fieldset>
          <legend className="text-sm font-semibold">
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
                <span className="inline-flex h-11 min-w-12 items-center justify-center rounded-full border border-line-strong bg-surface px-4 text-sm transition-colors hover:border-foreground peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground">
                  {variant.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div ref={actionsRef} className="space-y-3">
        <div className="flex gap-3">
          <div className="flex h-13 shrink-0 items-center overflow-hidden rounded-full border border-line-strong bg-surface">
            <button
              type="button"
              className={stepperButton}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <label htmlFor={quantityId} className="sr-only">
              Quantity
            </label>
            <output id={quantityId} aria-live="polite" className="w-8 text-center font-semibold tabular-nums">
              {quantity}
            </output>
            <button
              type="button"
              className={stepperButton}
              onClick={() => setQuantity((q) => Math.min(MAX_LINE_QUANTITY, q + 1))}
              disabled={quantity >= MAX_LINE_QUANTITY}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          <Button variant="accent" size="lg" className="flex-1 text-[1.0625rem] font-bold" onClick={add}>
            Add to cart
          </Button>
        </div>
        <Button variant="primary" size="lg" className="w-full" onClick={buyNow}>
          Buy now
        </Button>
      </div>

      {/* Mobile buy bar: price and Add to cart, while the main buttons are off screen. */}
      <div
        aria-hidden={actionsVisible}
        inert={actionsVisible}
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-200 lg:hidden ${actionsVisible ? "translate-y-full" : "translate-y-0"}`}
      >
        <div className="mx-auto flex max-w-content items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{name}</p>
            <MarketPrice
              price={price}
              marketPrices={marketPrices}
              className="text-base font-extrabold text-accent-ink"
            />
          </div>
          <Button variant="accent" size="lg" className="shrink-0 px-6 font-bold" onClick={add}>
            Add to cart
          </Button>
        </div>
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
export function AddedDrawer({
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
        className="absolute inset-0 bg-foreground/40"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="added-title"
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-background outline-none"
      >
        <div className="flex items-center justify-between border-b border-line bg-surface px-5 py-4">
          <p id="added-title" className="flex items-center gap-2 font-semibold">
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-success text-white">
              <CheckIcon className="size-3.5" />
            </span>
            Added to your cart
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Close
          </button>
        </div>
        <div className="flex gap-4 px-5 py-5">
          <ProductMedia
            image={image}
            name={name}
            sizes="96px"
            decorative
            className="size-24 shrink-0 border border-line"
          />
          <div className="min-w-0">
            <p className="font-semibold">{name}</p>
            <p className="mt-1 text-sm text-muted">Quantity {quantity}</p>
            {unit && (
              <p className="mt-1 text-sm font-semibold tabular-nums">
                {formatMoney({ ...unit, amount: unit.amount * quantity })}
              </p>
            )}
          </div>
        </div>
        <div className="mt-auto space-y-3 border-t border-line bg-surface px-5 py-5">
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <CheckIcon className="size-4 text-success" />
            {itemCount} {itemCount === 1 ? "item" : "items"} in your cart · free tracked shipping
          </p>
          <ButtonLink href="/checkout" variant="accent" size="lg" className="w-full font-bold">
            Checkout
          </ButtonLink>
          <ButtonLink href="/cart" variant="secondary" size="lg" className="w-full">
            View cart
          </ButtonLink>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 w-full text-center text-sm font-medium text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            Continue shopping
          </button>
          <p className="text-center text-xs text-muted">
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

/**
 * "Add to cart" on product cards: adds one of the product and opens the
 * added-to-cart drawer. Products with options link to their page instead.
 */
export function QuickAdd({
  productId,
  slug,
  name,
  image,
  price,
  marketPrices,
  hasVariants,
}: {
  productId: string;
  slug: string;
  name: string;
  image?: ProductImage;
  price?: Money;
  marketPrices?: Partial<Record<Market, Money>>;
  hasVariants: boolean;
}) {
  const [open, setOpen] = useState(false);

  if (hasVariants || !price) {
    return (
      <ButtonLink
        href={`/products/${slug}`}
        variant="secondary"
        size="sm"
        className="relative z-10 w-full"
        aria-label={`Choose options for ${name}`}
      >
        Choose options
      </ButtonLink>
    );
  }

  return (
    <>
      <Button
        variant="accent"
        size="sm"
        className="relative z-10 w-full font-bold"
        aria-label={`Add ${name} to cart`}
        onClick={() => {
          addToCart(productId, null, 1);
          setOpen(true);
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <path d="M3.5 6.5h13l-1 10.5h-11z" />
          <path d="M7 6.5V5a3 3 0 0 1 6 0v1.5" />
        </svg>
        Add to cart
      </Button>
      {open && (
        <AddedDrawer
          name={name}
          image={image}
          price={price}
          marketPrices={marketPrices}
          quantity={1}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}
