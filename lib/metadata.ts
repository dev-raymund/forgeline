import type { Metadata } from "next";
import { robotsDirectives } from "./seo";
import { site } from "./site";
import { decimalPrice } from "./structured-data";
import type { Product } from "./types";

/**
 * Site-wide sharing image: a static PNG (public/og.png), rendered once from the
 * former Geist-based design so it works on any host without a file system.
 */
export const socialImage = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: `${site.name}: ${site.tagline} ${site.message}`,
} as const;

interface PageMetadataInput {
  readonly title: string;
  readonly description: string;
  /** Path relative to `metadataBase`, for example "/shop". */
  readonly path: string;
  /** Opt this page out of indexing. Cannot opt in while indexing is disabled. */
  readonly noIndex?: boolean;
}

/**
 * Builds page metadata with a canonical URL and a complete Open Graph block.
 * Next.js merges `openGraph` shallowly, so each page supplies every field,
 * including the image (otherwise the root opengraph-image is dropped).
 */
export function pageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: PageMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: site.locale,
      url: path,
      title: `${title} — ${site.name}`,
      description,
      images: [socialImage],
    },
    // Always set, from the global switch, so a page can never loosen it.
    robots: robotsDirectives({ noIndex }),
  };
}

/**
 * Product page metadata: the shared page metadata with the product's own
 * photos as absolute Open Graph images. The Open Graph type is left out here
 * because Next.js has no "product" type; the page renders og:type "product"
 * and the price tags itself (see productOpenGraphTags).
 */
export function productMetadata(product: Product, { noIndex }: { noIndex: boolean }): Metadata {
  const base = pageMetadata({
    title: product.name,
    description: product.shortDescription,
    path: `/products/${product.slug}`,
    noIndex,
  });
  const images =
    product.images.length > 0
      ? product.images.map((image) => ({
          url: new URL(image.src, site.url).toString(),
          width: image.width,
          height: image.height,
          alt: image.alt,
        }))
      : [{ ...socialImage, url: new URL(socialImage.url, site.url).toString() }];
  return {
    ...base,
    openGraph: {
      siteName: site.name,
      locale: site.locale,
      url: `/products/${product.slug}`,
      title: `${product.name} — ${site.name}`,
      description: product.shortDescription,
      images,
    },
  };
}

/**
 * Open Graph product tags (as `property` meta tags) for Facebook and
 * Pinterest rich pins: og:type "product" and the US price in USD, shipping
 * included. Price tags are omitted when the product has no price.
 */
export function productOpenGraphTags(product: Product): { property: string; content: string }[] {
  const tags = [{ property: "og:type", content: "product" }];
  if (product.price) {
    const amount = decimalPrice(product.price.amount);
    const currency = product.price.currency;
    tags.push(
      { property: "product:price:amount", content: amount },
      { property: "product:price:currency", content: currency },
      // Pinterest also reads the og:price form.
      { property: "og:price:amount", content: amount },
      { property: "og:price:currency", content: currency },
    );
  }
  return tags;
}
