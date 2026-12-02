import { getCollections } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";
import { productGridClass } from "./product-grid-class";

export async function ProductGrid({
  products,
  className,
  showCollection = true,
}: {
  products: readonly Product[];
  className?: string;
  showCollection?: boolean;
}) {
  if (products.length === 0) {
    return (
      <p className="rounded-lg border border-line bg-surface px-6 py-12 text-center text-sm text-muted">
        No products are available here yet.
      </p>
    );
  }

  const collections = await getCollections();
  const names = new Map(collections.map((c) => [c.slug, c.name]));

  return (
    <ul role="list" className={cn(productGridClass, className)}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            collectionName={showCollection ? names.get(product.category) : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
