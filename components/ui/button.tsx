import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "accent" | "secondary" | "inverse" | "ghost-inverse";
type Size = "sm" | "md" | "lg";

// Pill buttons in sentence case. Orange ("accent") is reserved for the
// primary action on a screen; ink ("primary") for strong secondary actions.
const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  // Ink pill on light surfaces.
  primary: "border border-foreground bg-foreground text-white hover:bg-foreground/85",
  // Forge orange with white text: the one key action (add to cart, checkout).
  accent:
    "border border-accent-fill bg-accent-fill text-white hover:border-accent-fill-hover hover:bg-accent-fill-hover",
  // Quiet outline pill on light surfaces.
  secondary:
    "border border-line-strong bg-surface text-foreground hover:border-foreground",
  // Light pill on ink surfaces.
  inverse: "border border-white bg-white text-foreground hover:bg-white/90",
  // Outline on ink surfaces.
  "ghost-inverse":
    "border border-on-inverse/50 text-on-inverse hover:border-on-inverse hover:bg-on-inverse hover:text-foreground",
};

const sizes: Record<Size, string> = {
  sm: "min-h-11 px-4 text-sm",
  md: "min-h-11 px-5 text-[0.9375rem]",
  lg: "min-h-13 px-7 text-base",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}): string {
  return cn(base, variants[variant], sizes[size], className);
}

interface StyleProps {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentPropsWithoutRef<"button"> & StyleProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      {...props}
    />
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentPropsWithoutRef<typeof Link> & StyleProps) {
  return (
    <Link className={buttonStyles({ variant, size, className })} {...props} />
  );
}

/** Small arrow glyph for buttons and text links. */
export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn("size-3.5 shrink-0", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
}
