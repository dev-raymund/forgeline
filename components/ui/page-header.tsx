import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Eyebrow } from "./eyebrow";

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("border-b border-line pb-6 pt-8 md:pb-8 md:pt-12", className)}>
      {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
      <h1 className="text-headline font-extrabold">{title}</h1>
      {description && (
        <p className="mt-3 max-w-prose text-base text-muted md:text-lg">{description}</p>
      )}
      {children}
    </header>
  );
}
