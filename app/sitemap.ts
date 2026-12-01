import type { MetadataRoute } from "next";
import { getCollections, getProducts } from "@/lib/catalog";
import { indexablePaths, isIndexingEnabled } from "@/lib/seo";
import { site } from "@/lib/site";

/**
 * Empty while indexing is disabled, so no URLs (including demo products) are
 * published. When enabled, lists static pages, collections with real
 * products and real published products; demo products are always excluded.
 * Product entries carry their photos (image sitemap).
 * lastModified is omitted because the catalog has no real dates yet.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexingEnabled()) return [];

  const [collections, products] = await Promise.all([
    getCollections(),
    getProducts(),
  ]);
  const imagesByPath = new Map(
    products.map((product) => [
      `/products/${product.slug}`,
      product.images.map((image) => new URL(image.src, site.url).toString()),
    ]),
  );

  return indexablePaths(collections, products).map((path) => {
    const images = imagesByPath.get(path);
    return {
      url: new URL(path, site.url).toString(),
      ...(images && images.length > 0 ? { images } : {}),
    };
  });
}
