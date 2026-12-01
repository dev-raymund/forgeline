import { TrackOrder } from "@/components/track/track-order";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Track your order",
  description: "Check the progress of your FORGELINE order with your order reference and email.",
  path: "/track",
});

export default function TrackPage() {
  return (
    <Container className="pb-section">
      <PageHeader
        eyebrow="Orders"
        title="Track your order"
        description="See where your order is, from payment to delivery."
      />
      <TrackOrder />
    </Container>
  );
}
