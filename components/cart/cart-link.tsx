"use client";

import Link from "next/link";
import { useCartCount, useHydrated } from "@/lib/cart";
import { cn } from "@/lib/cn";

export function CartLink() {
  const hydrated = useHydrated();
  const count = useCartCount();
  const showCount = hydrated && count > 0;

  return (
    <Link
      href="/cart"
      aria-label={showCount ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"}
      className="relative inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2 text-sm font-semibold transition-colors hover:bg-sunken"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="size-[22px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M3.5 6.5h13l-1 10.5h-11z" />
        <path d="M7 6.5V5a3 3 0 0 1 6 0v1.5" />
      </svg>
      {/* Space is always reserved so the count appearing never shifts layout. */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute right-0 top-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[0.6875rem] font-bold tabular-nums",
          showCount ? "bg-accent-fill text-white" : "invisible",
        )}
      >
        {showCount ? count : 0}
      </span>
    </Link>
  );
}
