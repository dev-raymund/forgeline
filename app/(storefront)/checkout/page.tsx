import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { Container } from "@/components/ui/container";
import { getCartCatalog } from "@/lib/catalog";
import { isCheckoutEnabled } from "@/lib/checkout";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Checkout",
  description: "Review your order and pay securely with PayPal.",
  path: "/checkout",
  noIndex: true,
});

export default async function CheckoutPage() {
  const catalog = await getCartCatalog();

  return (
    <Container className="pb-section">
      <div className="flex flex-col gap-5 border-b border-line pb-8 pt-10 md:flex-row md:items-end md:justify-between md:pt-14">
        <h1 className="text-headline font-light">Checkout</h1>
        <CheckoutSteps current="Payment" />
      </div>
      <CheckoutView
        catalog={catalog}
        paypalClientId={isCheckoutEnabled() ? process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID : undefined}
      />
    </Container>
  );
}
