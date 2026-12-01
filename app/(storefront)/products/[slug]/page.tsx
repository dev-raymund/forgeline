import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductDetails } from "@/components/product/product-details";
import { Container } from "@/components/ui/container";
import { ProductDetailSkeleton } from "@/components/ui/skeleton";
import { getProduct, getProductSlugs } from "@/lib/catalog";
import { productMetadata, productOpenGraphTags } from "@/lib/metadata";
import { isIndexableProduct } from "@/lib/seo";

/** Pages are fully static. Only prerendered slugs exist; any other slug is a real 404. */
export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  return productMetadata(product, {
    // Demo products are never indexed, even after indexing is enabled.
    noIndex: !isIndexableProduct(product),
  });
}

/**
 * og:type "product" and price tags. Next.js metadata only renders `name`
 * attributes for custom tags, so these are React <meta> elements, which
 * React hoists into <head> with their `property` attribute intact.
 */
async function ProductOpenGraph({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return null;
  return productOpenGraphTags(product).map(({ property, content }) => (
    <meta key={property} property={property} content={content} />
  ));
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Container>
      <ProductOpenGraph params={params} />
      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </Container>
  );
}
