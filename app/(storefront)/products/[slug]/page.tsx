import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductDetails } from "@/components/product/product-details";
import { Container } from "@/components/ui/container";
import { ProductDetailSkeleton } from "@/components/ui/skeleton";
import { getProduct, getProductSlugs } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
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
  return pageMetadata({
    title: product.name,
    description: product.shortDescription,
    path: `/products/${product.slug}`,
    // Demo products are never indexed, even after indexing is enabled.
    noIndex: !isIndexableProduct(product),
  });
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Container>
      <Suspense fallback={<ProductDetailSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </Container>
  );
}
