import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { getProduct } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";
import { getGuide, guides, type Guide } from "@/lib/guides";
import { pageMetadata } from "@/lib/metadata";
import { DELIVERY_ESTIMATE, DISPATCH_BUSINESS_DAYS } from "@/lib/policy";
import { site } from "@/lib/site";
import { serializeJsonLd } from "@/lib/structured-data";
import type { Product } from "@/lib/types";

/** Pages are fully static. Only listed guides exist; any other slug is a real 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return pageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
  });
}

/** Catalog spec labels worth listing in a guide (not packaging data). */
const FACT_LABELS = ["Material", "Colour", "Size", "Slots", "Connectors", "Cover", "In the pack", "Clip size", "Capacity", "Cable", "Handles"] as const;

function articleJsonLd(guide: Guide) {
  const url = `${site.url}/guides/${guide.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    url,
    mainEntityOfPage: url,
    datePublished: guide.published,
    author: { "@type": "Organization", name: site.name, url: site.url },
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  };
}

function ProductSection({ product }: { product: Product }) {
  const facts = FACT_LABELS.flatMap((label) => {
    const spec = product.specifications?.find((s) => s.label === label);
    return spec ? [spec] : [];
  });
  return (
    <section aria-labelledby={product.slug} className="mt-10">
      <h3 id={product.slug} className="text-lg font-semibold tracking-tight">
        {product.name}
      </h3>
      {product.description.map((text) => (
        <p key={text} className="mt-2">
          {text}
        </p>
      ))}
      <ul className="mt-3 space-y-1">
        {facts.map((fact) => (
          <li key={fact.label}>
            <strong>{fact.label}:</strong> {fact.value}
          </li>
        ))}
        {product.price && (
          <li>
            <strong>Price:</strong> {formatMoney(product.price)} (US, shipping included)
          </li>
        )}
      </ul>
      <p className="mt-3">
        <Link href={`/products/${product.slug}`}>See the {product.name}</Link>
      </p>
    </section>
  );
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const products = (await Promise.all(guide.products.map((s) => getProduct(s)))).filter(
    (p): p is Product => p !== undefined,
  );

  return (
    <Container className="pb-section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleJsonLd(guide)) }}
      />
      <div className="pt-6">
        <Breadcrumbs
          items={[{ label: "Guides", href: "/guides" }, { label: guide.title }]}
        />
      </div>
      <PageHeader eyebrow="Guide" title={guide.title} className="pt-4 md:pt-6" />
      <div className="mt-8 max-w-prose space-y-4 text-base text-muted [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-foreground">
        {guide.intro.map((text) => (
          <p key={text}>{text}</p>
        ))}

        <h2 className="pt-6 text-xl font-semibold tracking-tight text-foreground">
          What to look for
        </h2>
        {guide.lookFor.map((section) => (
          <div key={section.heading}>
            <h3 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
              {section.heading}
            </h3>
            {section.paragraphs.map((text) => (
              <p key={text} className="mt-2">
                {text}
              </p>
            ))}
          </div>
        ))}

        <h2 className="pt-6 text-xl font-semibold tracking-tight text-foreground">
          Items from our range
        </h2>
        {products.map((product) => (
          <ProductSection key={product.slug} product={product} />
        ))}

        <h2 className="pt-6 text-xl font-semibold tracking-tight text-foreground">
          Shipping
        </h2>
        <p>
          Shipping to the United States and Australia is free and tracked: it is included in the
          price, and we email you a tracking number once your order ships. We aim to send every
          order within {DISPATCH_BUSINESS_DAYS} business days of payment, and our partners estimate
          delivery at about {DELIVERY_ESTIMATE.US.replace("–", " to ")} business days to the United
          States and {DELIVERY_ESTIMATE.AU.replace("–", " to ")} business days to Australia after
          the parcel ships. See{" "}
          <Link href="/shipping">shipping and delivery</Link> for details.
        </p>
      </div>
    </Container>
  );
}
