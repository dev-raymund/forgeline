import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type Size = "sm" | "md";

const sizes: Record<Size, string> = {
  // 44px: compact controls (header country, sort); still a full tap target.
  sm: "h-11 pl-3.5 pr-9 text-sm",
  // 48px: form fields.
  md: "h-12 pl-4 pr-10 text-base",
};

/**
 * The store's one select. A native <select> (keyboard, screen reader and
 * mobile pickers work as expected) with the platform arrow removed and a
 * chevron drawn 12px from the right edge. Pass `id` and pair it with a
 * <label htmlFor>, or give it an `aria-label`.
 *
 * `className` styles the <select> (border colour, width); `wrapperClassName`
 * places the control in its layout.
 */
export function Select({
  size = "md",
  className,
  wrapperClassName,
  children,
  ...props
}: Omit<ComponentPropsWithoutRef<"select">, "size"> & {
  size?: Size;
  wrapperClassName?: string;
}) {
  return (
    <span className={cn("relative inline-flex", wrapperClassName)}>
      <select
        {...props}
        className={cn(
          "w-full min-w-0 cursor-pointer appearance-none rounded-md border border-line-strong bg-surface font-medium text-foreground transition-colors",
          "hover:border-foreground focus-visible:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
          "disabled:cursor-not-allowed disabled:opacity-60",
          sizes[size],
          className,
        )}
      >
        {children}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted"
      >
        <path d="m4 6 4 4 4-4" />
      </svg>
    </span>
  );
}
