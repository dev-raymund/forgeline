import Link from "next/link";
import { cn } from "@/lib/cn";
import type { Collection } from "@/lib/types";

const pill =
  "inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors";

/**
 * Filter pills: "All" plus one per collection, with the current one marked.
 * Scrolls sideways on narrow screens instead of wrapping into many rows.
 */
export function CollectionPills({
  collections,
  counts,
  current,
}: {
  collections: readonly Collection[];
  counts: Readonly<Record<string, number>>;
  /** Collection slug, or undefined for "All". */
  current?: string;
}) {
  const items = [
    { href: "/shop", label: "All", key: undefined as string | undefined },
    ...collections.map((c) => ({ href: `/collections/${c.slug}`, label: c.name, key: c.slug })),
  ];
  return (
    <nav aria-label="Filter by collection" className="-mx-gutter mt-5 overflow-x-auto px-gutter">
      <ul className="flex gap-2 pb-1">
        {items.map((item) => {
          const active = item.key === current;
          const count = item.key ? counts[item.key] : undefined;
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  pill,
                  active
                    ? "border-foreground bg-foreground text-white"
                    : "border-line bg-surface hover:border-foreground",
                )}
              >
                {item.label}
                {count !== undefined && (
                  <span className={cn("text-xs font-medium", active ? "text-white/70" : "text-muted")}>
                    {count}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
