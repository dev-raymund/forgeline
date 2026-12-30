import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionPills } from "@/components/collection/collection-pills";
import { SortableProductGrid } from "@/components/product/sortable-product-grid";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/container";
import { ProductGridSkeleton, Skeleton } from "@/components/ui/skeleton";
import {
  getCollection,
  getCollections,
  getProductCounts,
  getProducts,
  getStockedCollections,
  isCollectionSlug,
  sortByFeatured,
} from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";
import { isIndexableProduct } from "@/lib/seo";

/** Pages are fully static. Only prerendered slugs exist; any other slug is a real 404. */
export const dynamicParams = false;

export async function generateStaticParams() {
  const collections = await getCollections();
  return collections.map((collection) => ({ slug: collection.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) return {};
  const products = await getProducts({ category: collection.slug });
  return pageMetadata({
    title: collection.name,
    description: `${collection.summary} ${collection.description}`,
    path: `/collections/${collection.slug}`,
    // Matches the sitemap: collections with only demo products stay noindex.
    noIndex: !products.some(isIndexableProduct),
  });
}

export default function CollectionPage({
  params,
}: PageProps<"/collections/[slug]">) {
  return (
    <Container className="pb-section">
      <Suspense fallback={<CollectionSkeleton />}>
        <CollectionContent params={params} />
      </Suspense>
    </Container>
  );
}

async function CollectionContent({
  params,
}: Pick<PageProps<"/collections/[slug]">, "params">) {
  const { slug } = await params;
  if (!isCollectionSlug(slug)) notFound();

  const [collection, products, collections, counts] = await Promise.all([
    getCollection(slug),
    getProducts({ category: slug }),
    getStockedCollections(),
    getProductCounts(),
  ]);
  if (!collection) notFound();

  return (
    <>
      <div className="pt-6 md:pt-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            { label: collection.name },
          ]}
        />
      </div>
      <header className="border-b border-line pb-6 pt-4 md:pb-8 md:pt-6">
        <h1 className="text-headline font-extrabold">{collection.name}</h1>
        <p className="mt-3 max-w-prose text-base text-muted md:text-lg">
          {collection.description} Every price includes tracked shipping to the US and Australia.
        </p>
        <CollectionPills collections={collections} counts={counts} current={collection.slug} />
      </header>
      <SortableProductGrid products={sortByFeatured(products)} />
    </>
  );
}

function CollectionSkeleton() {
  return (
    <div>
      <Skeleton className="mt-6 h-4 w-48 md:mt-8" />
      <div className="space-y-4 border-b border-line pb-8 pt-6">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-5 w-full max-w-prose" />
        <Skeleton className="h-11 w-80 rounded-full" />
      </div>
      <div className="py-6">
        <Skeleton className="h-4 w-24" />
      </div>
      <ProductGridSkeleton />
    </div>
  );
}
