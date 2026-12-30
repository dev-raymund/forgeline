import type { Metadata } from "next";
import { CollectionGrid } from "@/components/collection/collection-grid";
import { Hero } from "@/components/home/hero";
import { CtaBand, Faq, HowItWorks, TrustStrip } from "@/components/home/home-sections";
import { ProductGrid } from "@/components/product/product-grid";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { getFeaturedProducts, getProducts } from "@/lib/catalog";
import { serializeJsonLd, storeJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** Hero collage: four of the featured products, chosen for clear photos. */
const HERO_SLUGS = [
  "packing-cubes-8-piece",
  "foldable-laptop-stand",
  "pilates-grip-socks",
  "phone-ring-holder",
];

/** Six fills every row of the grid: two across on phones, three on larger screens. */
const FEATURED_COUNT = 6;

/** Home-page category tiles skip collections with fewer products than this. */
const MIN_TILE_PRODUCTS = 2;

export default async function HomePage() {
  const [featured, products] = await Promise.all([getFeaturedProducts(FEATURED_COUNT), getProducts()]);
  const heroProducts = HERO_SLUGS.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug);
    return product ? [product] : [];
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(storeJsonLd()) }}
      />
      <Hero products={heroProducts} />
      <TrustStrip />

      <section aria-labelledby="featured-products-title" id="featured-products" className="scroll-mt-20">
        <Container className="py-section">
          <SectionHeading
            id="featured-products-title"
            title="Featured products"
            description="Every price includes tracked shipping."
            action={{ href: "/shop", label: "Shop all" }}
          />
          <ProductGrid products={featured} className="lg:grid-cols-3!" />
        </Container>
      </section>

      <section aria-labelledby="categories-title" className="border-t border-line">
        <Container className="py-section">
          <SectionHeading
            id="categories-title"
            title="Shop by category"
            action={{ href: "/collections", label: "All collections" }}
          />
          <CollectionGrid minProducts={MIN_TILE_PRODUCTS} />
        </Container>
      </section>

      <HowItWorks />
      <Faq />
      <CtaBand />
    </>
  );
}
