import Link from "next/link";
import { CartLink } from "@/components/cart/cart-link";
import { Container } from "@/components/ui/container";
import { Wordmark } from "@/components/ui/wordmark";
import { getCollectionCovers, getCollections, getProductCounts } from "@/lib/catalog";
import { companyLinks } from "@/lib/site";
import { HeaderShell } from "./header-shell";
import { MarketSelect } from "./market-select";
import { MobileNav, type CollectionNavItem } from "./mobile-nav";

const navLink =
  "inline-flex min-h-11 items-center text-[0.9375rem] font-medium text-muted transition-colors hover:text-foreground";

/** Collections with at least this many products appear in the main navigation. */
const MIN_NAV_PRODUCTS = 2;

export async function Header() {
  const [collections, counts, covers] = await Promise.all([
    getCollections(),
    getProductCounts(),
    getCollectionCovers(),
  ]);
  const items: CollectionNavItem[] = collections
    .filter((collection) => counts[collection.slug] >= MIN_NAV_PRODUCTS)
    .map((collection) => ({
      href: `/collections/${collection.slug}`,
      label: collection.name,
      summary: collection.summary,
      image: covers[collection.slug]?.images[0],
    }));

  return (
    <HeaderShell>
      <Container className="relative flex h-16 items-center gap-3 lg:gap-8">
        <Link href="/" aria-label="Forgeline home" className="-my-2 shrink-0 py-2 text-[0.875rem] sm:text-[0.9375rem]">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-6">
            <li>
              <Link href="/shop" className={`${navLink} font-semibold text-foreground`}>
                Shop all
              </Link>
            </li>
            {items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={navLink}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <MarketSelect variant="compact" />
          <CartLink />
          <MobileNav items={items} companyLinks={companyLinks} />
        </div>
      </Container>
    </HeaderShell>
  );
}
