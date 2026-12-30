import { CollectionGrid } from "@/components/collection/collection-grid";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Collections",
  description:
    "Explore FORGELINE's collections: Gear, Home, Tech and Active.",
  path: "/collections",
});

export default function CollectionsPage() {
  return (
    <Container className="pb-section">
      <PageHeader
        eyebrow="Collections"
        title="Every collection, one standard"
        description="Every collection follows the same idea: practical essentials, chosen with care, for the way you actually live."
      />
      <div className="pt-6 md:pt-8">
        <CollectionGrid headingLevel="h2" />
      </div>
    </Container>
  );
}
