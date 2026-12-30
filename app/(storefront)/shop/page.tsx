import { CollectionPills } from "@/components/collection/collection-pills";
import { SortableProductGrid } from "@/components/product/sortable-product-grid";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { getProductCounts, getProducts, getStockedCollections, sortByFeatured } from "@/lib/catalog";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Shop all",
  description:
    "Browse every FORGELINE essential across Gear, Home, Tech and Active.",
  path: "/shop",
});

export default async function ShopPage() {
  const [products, collections, counts] = await Promise.all([
    getProducts(),
    getStockedCollections(),
    getProductCounts(),
  ]);
  const names = Object.fromEntries(collections.map((c) => [c.slug, c.name]));

  return (
    <Container className="pb-section">
      <PageHeader
        title="Shop all"
        description="Everyday essentials for travel, home, desk and training. Every price includes tracked shipping to the US and Australia."
      >
        <CollectionPills collections={collections} counts={counts} />
      </PageHeader>
      <SortableProductGrid products={sortByFeatured(products)} collectionNames={names} />
    </Container>
  );
}
