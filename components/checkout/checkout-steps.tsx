import { CheckIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const STEPS = ["Cart", "Payment", "Confirmation"] as const;

/** Progress indicator: where the shopper is in the purchase. */
export function CheckoutSteps({ current }: { current: (typeof STEPS)[number] }) {
  const currentIndex = STEPS.indexOf(current);
  return (
    <ol aria-label="Checkout progress" className="flex items-center gap-2 text-sm sm:gap-3">
      {STEPS.map((step, index) => {
        const done = index < currentIndex;
        const active = index === currentIndex;
        return (
          <li key={step} className="flex items-center gap-2 sm:gap-3">
            <span
              aria-current={active ? "step" : undefined}
              className={cn(
                "flex items-center gap-2",
                active ? "font-medium text-foreground" : "text-muted",
              )}
            >
              <span
                className={cn(
                  "inline-flex size-6 items-center justify-center rounded-full border text-xs tabular-nums",
                  done && "border-foreground bg-foreground text-cream",
                  active && "border-foreground text-foreground",
                  !done && !active && "border-line-strong",
                )}
              >
                {done ? <CheckIcon className="size-3.5" /> : index + 1}
              </span>
              {step}
            </span>
            {index < STEPS.length - 1 && (
              <span aria-hidden="true" className="h-px w-6 bg-line-strong sm:w-10" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
