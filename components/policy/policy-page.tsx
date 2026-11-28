import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";

export interface PolicySection {
  readonly id: string;
  readonly title: string;
  readonly body: ReactNode;
}

/**
 * Shared layout for the store policies (shipping, returns, privacy, terms):
 * a page header, the last-updated date, and two-column sections that match
 * the About page.
 */
export function PolicyPage({
  eyebrow,
  title,
  description,
  updated,
  sections,
}: {
  eyebrow: string;
  title: string;
  description: string;
  /** Human-readable date, for example "27 November 2026". */
  updated: string;
  sections: readonly PolicySection[];
}) {
  return (
    <Container className="pb-section">
      <PageHeader eyebrow={eyebrow} title={title} description={description} />
      <p className="text-sm text-muted">Last updated {updated}</p>
      <div className="mt-6">
        {sections.map((section) => (
          <section
            key={section.id}
            aria-labelledby={section.id}
            className="grid gap-6 border-t border-line py-12 md:grid-cols-12 md:gap-12"
          >
            <h2 id={section.id} className="text-xl font-semibold tracking-tight md:col-span-4">
              {section.title}
            </h2>
            <div className="max-w-prose space-y-4 text-base text-muted md:col-span-8 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_strong]:text-foreground">
              {section.body}
            </div>
          </section>
        ))}
      </div>
    </Container>
  );
}
