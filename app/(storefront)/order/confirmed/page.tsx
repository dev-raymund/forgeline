import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { OrderConfirmation } from "@/components/checkout/order-confirmation";
import { Container } from "@/components/ui/container";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Order confirmed",
  description: "Your FORGELINE order is confirmed.",
  path: "/order/confirmed",
  noIndex: true,
});

export default function OrderConfirmedPage() {
  return (
    <Container className="pb-section">
      <div className="flex justify-end border-b border-line pb-6 pt-10">
        <CheckoutSteps current="Confirmation" />
      </div>
      <OrderConfirmation />
    </Container>
  );
}
