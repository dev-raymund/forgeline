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

/** Hero collage: four products whose photos read well on a white stage. */
const HERO_SLUGS = [
  "collapsible-water-bottle",
  "travel-cable-organizer-bag",
  "phone-ring-holder",
  "resistance-band",
];

/** Home-page category tiles skip collections with fewer products than this. */
const MIN_TILE_PRODUCTS = 2;

export default async function HomePage() {
  const [popular, products] = await Promise.all([getFeaturedProducts(8), getProducts()]);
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

      <section aria-labelledby="popular-picks-title" id="popular-picks" className="scroll-mt-20">
        <Container className="py-section">
          <SectionHeading
            id="popular-picks-title"
            title="Popular picks"
            description="A few favourites from the range. Every price includes tracked shipping."
            action={{ href: "/shop", label: "Shop all" }}
          />
          <ProductGrid products={popular} />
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
