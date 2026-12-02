import { CartView } from "@/components/cart/cart-view";
import { ProductGrid } from "@/components/product/product-grid";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCartCatalog, getFeaturedProducts } from "@/lib/catalog";
import { isCheckoutEnabled } from "@/lib/checkout";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Cart",
  description: "Review the items in your FORGELINE cart.",
  path: "/cart",
  noIndex: true,
});

export default async function CartPage() {
  const [catalog, suggestions] = await Promise.all([getCartCatalog(), getFeaturedProducts(4)]);

  return (
    <Container className="pb-section">
      <PageHeader title="Your cart" />
      <CartView catalog={catalog} checkoutEnabled={isCheckoutEnabled()} />
      <section aria-labelledby="cart-suggestions" className="mt-4 border-t border-line pt-10">
        <SectionHeading
          id="cart-suggestions"
          title="You may also like"
          action={{ href: "/shop", label: "Shop all" }}
        />
        <ProductGrid products={suggestions} showCollection={false} />
      </section>
    </Container>
  );
}
