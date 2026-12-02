import Link from "next/link";
import type { Product } from "@/lib/types";
import { QuickAdd } from "./add-to-cart";
import { MarketPrice } from "./market-price";
import { ProductMedia } from "./product-media";

/** Card photo widths: 2 columns on phones, 3 on tablets, 4 from 1024px (max 80rem page). */
export const productGridSizes =
  "(min-width: 80rem) 290px, (min-width: 64rem) 23vw, (min-width: 48rem) 31vw, 46vw";

/**
 * Product card: white photo stage, name, price, shipping line and an
 * "Add to cart" button. The product name is the link and is stretched over
 * the whole card; the button sits above it so both stay usable.
 */
export function ProductCard({
  product,
  collectionName,
  headingLevel = "h3",
}: {
  product: Product;
  collectionName?: string;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-shadow duration-200 hover:shadow-card focus-within:shadow-card">
      <ProductMedia
        image={product.images[0]}
        name={product.name}
        sizes={productGridSizes}
        decorative
        zoomOnHover
        className="rounded-none"
      />
      <div className="flex flex-1 flex-col border-t border-line p-3 sm:p-4">
        {collectionName && (
          <p className="text-xs font-medium text-muted">{collectionName}</p>
        )}
        <Heading className="mt-1 font-sans text-[0.9375rem] font-semibold leading-snug">
          <Link
            href={`/products/${product.slug}`}
            className="after:absolute after:inset-0 after:rounded-lg after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-foreground"
          >
            {product.name}
          </Link>
        </Heading>
        <MarketPrice
          price={product.price}
          marketPrices={product.marketPrices}
          className="mt-1.5 text-lg font-extrabold"
        />
        <p className="mt-0.5 text-xs font-medium text-success">Free tracked shipping</p>
        <div className="mt-auto pt-3">
          <QuickAdd
            productId={product.id}
            slug={product.slug}
            name={product.name}
            image={product.images[0]}
            price={product.price}
            marketPrices={product.marketPrices}
            hasVariants={Boolean(product.variants?.length)}
          />
        </div>
      </div>
    </article>
  );
}
