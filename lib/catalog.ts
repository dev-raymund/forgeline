/**
 * Catalog data access. Every page and component reads products and
 * collections through these functions; nothing else imports the data source.
 *
 * Caching: the current source is a static in-memory module, so every read
 * resolves during prerendering and pages are emitted as static HTML. There is
 * no I/O to cache yet, so these functions intentionally do not use
 * `"use cache"`. When a remote catalog replaces the demo data, add
 * `"use cache"` with `cacheLife(...)` and `cacheTag(...)` inside these
 * functions so pages stay in the static shell and can be revalidated on
 * demand.
 */
import { launchProducts } from "./data/catalog";
import { demoCollections } from "./data/demo-catalog";
import type {
  CartCatalogEntry,
  Collection,
  CollectionSlug,
  Product,
} from "./types";

const collectionSlugs = new Set<string>(demoCollections.map((c) => c.slug));

export function isCollectionSlug(value: string): value is CollectionSlug {
  return collectionSlugs.has(value);
}

function isPublished(product: Product): boolean {
  return product.status === "published";
}

export async function getCollections(): Promise<readonly Collection[]> {
  return demoCollections;
}

/**
 * Collections with at least one published product. Use this for links and
 * lists, so shoppers are never sent to an empty collection. An empty
 * collection's own page still loads (noindex, and not in the sitemap).
 */
export async function getStockedCollections(): Promise<readonly Collection[]> {
  const counts = await getProductCounts();
  return demoCollections.filter((collection) => counts[collection.slug] > 0);
}

export async function getCollection(
  slug: string,
): Promise<Collection | undefined> {
  return demoCollections.find((collection) => collection.slug === slug);
}

interface ProductQuery {
  readonly category?: CollectionSlug;
  readonly limit?: number;
}

export async function getProducts({
  category,
  limit,
}: ProductQuery = {}): Promise<readonly Product[]> {
  const products = launchProducts.filter(
    (product) =>
      isPublished(product) && (!category || product.category === category),
  );
  return limit === undefined ? products : products.slice(0, limit);
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return launchProducts.find(
    (product) => product.slug === slug && isPublished(product),
  );
}

/** Published product counts keyed by collection. */
export async function getProductCounts(): Promise<
  Readonly<Record<CollectionSlug, number>>
> {
  const counts: Record<CollectionSlug, number> = {
    gear: 0,
    home: 0,
    tech: 0,
    active: 0,
    tools: 0,
  };
  for (const product of await getProducts()) counts[product.category] += 1;
  return counts;
}

/**
 * Products in "Featured" order: those with a `featured` rank first (1, 2, …),
 * then the rest in catalog order. Display only; not a sales ranking.
 */
export function sortByFeatured<T extends Pick<Product, "featured">>(
  products: readonly T[],
): T[] {
  return products
    .map((product, index) => ({ product, index }))
    .sort(
      (a, b) =>
        (a.product.featured ?? Infinity) - (b.product.featured ?? Infinity) ||
        a.index - b.index,
    )
    .map(({ product }) => product);
}

/** The home page's "Featured products": products with a `featured` rank, in order. */
export async function getFeaturedProducts(
  limit: number,
): Promise<readonly Product[]> {
  return sortByFeatured(
    (await getProducts()).filter((product) => product.featured !== undefined),
  ).slice(0, limit);
}

/**
 * "You may also like": the same collection first, then featured products
 * from other collections, never the excluded products themselves.
 */
export async function getRelatedProducts(
  product: Product,
  limit: number,
): Promise<readonly Product[]> {
  return getRecommendedProducts([product.id], limit, product.category);
}

export async function getRecommendedProducts(
  excludeIds: readonly string[],
  limit: number,
  preferCategory?: CollectionSlug,
): Promise<readonly Product[]> {
  const all = sortByFeatured(await getProducts()).filter(
    (item) => !excludeIds.includes(item.id),
  );
  const same = preferCategory
    ? all.filter((item) => item.category === preferCategory)
    : [];
  const others = all.filter((item) => !same.includes(item));
  return [...same, ...others].slice(0, limit);
}

/**
 * A representative photo for each collection: its first product in
 * "Featured" order. Used for collection tiles instead of staged scenes.
 */
export async function getCollectionCovers(): Promise<
  Readonly<Partial<Record<CollectionSlug, Product>>>
> {
  const covers: Partial<Record<CollectionSlug, Product>> = {};
  for (const product of sortByFeatured(await getProducts())) {
    covers[product.category] ??= product;
  }
  return covers;
}

export async function getProductSlugs(): Promise<readonly string[]> {
  return (await getProducts()).map((product) => product.slug);
}

/** Minimal product data for the client-side cart prototype. */
export async function getCartCatalog(): Promise<readonly CartCatalogEntry[]> {
  const [products, collections] = await Promise.all([
    getProducts(),
    getCollections(),
  ]);
  const names = new Map(collections.map((c) => [c.slug, c.name]));
  return products.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    collectionName: names.get(product.category) ?? "",
    image: product.images[0],
    price: product.price,
    marketPrices: product.marketPrices,
    variants: (product.variants ?? []).map(({ id, name, price }) => ({
      id,
      name,
      price,
    })),
  }));
}
