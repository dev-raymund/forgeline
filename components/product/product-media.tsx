import Image from "next/image";
import { cn } from "@/lib/cn";
import type { ProductImage } from "@/lib/types";

/**
 * Product photo on a white "stage": a square tile with padding, the photo
 * scaled to fit (`object-contain`, never cropped, so text printed on supplier
 * photos stays whole). Every product surface (cards, product page, cart,
 * checkout) uses it so photos are presented the same way.
 *
 * Photos are 1000×1000 masters. Callers cap the rendered size with their
 * layout and pass a matching `sizes`; the optimizer never enlarges a photo
 * beyond its 1000px source.
 */
export function ProductMedia({
  image,
  name,
  sizes,
  preload = false,
  decorative = false,
  zoomOnHover = false,
  inset = "inset-[6%]",
  className,
}: {
  image?: ProductImage;
  name: string;
  sizes: string;
  preload?: boolean;
  decorative?: boolean;
  zoomOnHover?: boolean;
  /** Padding around the photo inside the stage, as an `inset-*` class. */
  inset?: string;
  className?: string;
  /** Kept for older call sites; placeholders no longer show a label. */
  label?: string;
}) {
  return (
    <div className={cn("relative aspect-square overflow-hidden rounded-lg bg-surface", className)}>
      {image ? (
        <div className={cn("absolute", inset)}>
          <Image
            src={image.src}
            alt={decorative ? "" : image.alt}
            fill
            sizes={sizes}
            preload={preload}
            className={cn(
              "rounded-sm object-contain",
              zoomOnHover &&
                "transition-transform duration-500 ease-standard group-hover:scale-[1.03]",
            )}
          />
        </div>
      ) : (
        <div
          {...(decorative
            ? { "aria-hidden": true }
            : { role: "img", "aria-label": `${name}: product photo coming soon` })}
          className="absolute inset-0 flex items-center justify-center bg-tile"
        >
          <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 text-foreground/15">
            <rect width="32" height="32" rx="4" fill="currentColor" />
            <path d="M10 7h13v4h-9v4h7v4h-7v6h-4z" className="fill-surface" />
          </svg>
        </div>
      )}
    </div>
  );
}
