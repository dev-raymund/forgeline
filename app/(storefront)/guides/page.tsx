import Link from "next/link";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { guides } from "@/lib/guides";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Buying guides",
  description: "Plain, practical guides to choosing everyday essentials for travel, home and work.",
  path: "/guides",
});

export default function GuidesPage() {
  return (
    <Container className="pb-section">
      <PageHeader
        eyebrow="Guides"
        title="Buying guides"
        description="Plain, practical advice for choosing everyday essentials."
      />
      <ul className="mt-6 divide-y divide-line">
        {guides.map((guide) => (
          <li key={guide.slug} className="py-6">
            <h2 className="text-xl font-semibold tracking-tight">
              <Link
                href={`/guides/${guide.slug}`}
                className="underline-offset-4 hover:underline"
              >
                {guide.title}
              </Link>
            </h2>
            <p className="mt-2 max-w-prose text-base text-muted">{guide.description}</p>
          </li>
        ))}
      </ul>
    </Container>
  );
}
