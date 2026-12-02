import Link from "next/link";
import { ProductMedia } from "@/components/product/product-media";
import { Arrow } from "@/components/ui/button";
import { getCollectionCovers, getCollections, getProductCounts } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatCount } from "@/lib/format";

/**
 * Collection tiles, each shown with a real product photo from that
 * collection on a white stage. `minProducts` hides thin collections (used on
 * the home page so a one-item collection isn't promoted).
 */
export async function CollectionGrid({
  headingLevel = "h3",
  minProducts = 1,
  className,
}: {
  headingLevel?: "h2" | "h3";
  minProducts?: number;
  className?: string;
}) {
  const [collections, counts, covers] = await Promise.all([
    getCollections(),
    getProductCounts(),
    getCollectionCovers(),
  ]);
  const Heading = headingLevel;
  const shown = collections.filter((c) => counts[c.slug] >= minProducts);

  return (
    <ul
      role="list"
      className={cn("grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 lg:gap-5", className)}
    >
      {shown.map((collection) => {
        const cover = covers[collection.slug];
        return (
          <li key={collection.slug}>
            <Link
              href={`/collections/${collection.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-shadow duration-200 hover:shadow-card"
            >
              <ProductMedia
                image={cover?.images[0]}
                name={collection.name}
                decorative
                zoomOnHover
                sizes="(min-width: 80rem) 290px, (min-width: 48rem) 23vw, 46vw"
                className="rounded-none"
              />
              <div className="flex flex-1 flex-col border-t border-line p-3 sm:p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <Heading className="text-lg font-bold">{collection.name}</Heading>
                  <span className="text-xs font-medium text-muted">
                    {formatCount(counts[collection.slug], "item")}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">{collection.summary}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold">
                  Shop {collection.name}
                  <Arrow className="size-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
