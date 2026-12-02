"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import type { ProductImage } from "@/lib/types";
import { ProductMedia } from "./product-media";

/** Product page photo: at most 520px wide, so 1000px masters stay sharp. */
export const galleryMainSizes = "(min-width: 560px) 520px, calc(100vw - 32px)";

/**
 * Product page gallery: the main photo on a white stage and, when a product
 * has more than one photo, a row of thumbnails that switch it.
 */
export function ProductGallery({
  images,
  name,
}: {
  images: readonly ProductImage[];
  name: string;
}) {
  const [index, setIndex] = useState(0);
  const current = images[index];

  return (
    <div className="mx-auto w-full max-w-[520px] lg:mx-0">
      <ProductMedia
        image={current}
        name={name}
        sizes={galleryMainSizes}
        preload={index === 0}
        inset="inset-[5%]"
        className="border border-line"
      />
      {images.length > 1 && (
        <ul role="list" className="mt-3 flex flex-wrap gap-2" aria-label="Product photos">
          {images.map((image, i) => (
            <li key={image.src}>
              <button
                type="button"
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className={cn(
                  "relative block size-16 overflow-hidden rounded-md border-2 bg-surface p-1 transition-colors",
                  i === index ? "border-foreground" : "border-line hover:border-line-strong",
                )}
              >
                <span className="relative block size-full">
                  <Image src={image.src} alt="" fill sizes="64px" className="object-contain" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
