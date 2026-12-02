import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "./button";
import { Eyebrow } from "./eyebrow";

/** Section heading: optional label, a bold title, and an optional link on the right. */
export function SectionHeading({
  id,
  title,
  eyebrow,
  description,
  action,
}: {
  id?: string;
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow className="mb-2">{eyebrow}</Eyebrow>}
        <h2 id={id} className="text-headline font-extrabold">
          {title}
        </h2>
        {description && <p className="mt-2 max-w-prose text-base text-muted">{description}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="group inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-[0.9375rem] font-semibold underline-offset-4 hover:underline md:self-auto"
        >
          {action.label}
          <Arrow className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
