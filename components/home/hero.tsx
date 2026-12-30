import Link from "next/link";
import { MarketPrice } from "@/components/product/market-price";
import { ProductMedia } from "@/components/product/product-media";
import { Arrow, ButtonLink } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/icons";
import { Container } from "@/components/ui/container";
import { DAMAGE_CLAIM_DAYS } from "@/lib/policy";
import type { Product } from "@/lib/types";

/**
 * Home hero: value proposition and actions beside a 2×2 collage of real
 * product photos on white stages (each links to its product).
 */
export function Hero({ products }: { products: readonly Product[] }) {
  return (
    <section aria-labelledby="hero-title" className="border-b border-line">
      <Container className="grid items-center gap-8 py-8 md:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] lg:gap-14 lg:py-16">
        <div>
          <h1 id="hero-title" className="text-display font-extrabold">
            Everyday essentials, shipped free to the US &amp; Australia
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted md:text-lg">
            Practical finds for travel, home, desk and training. Prices are in USD with tracked
            shipping included, and checkout is secured by PayPal.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="#featured-products" variant="accent" size="lg" className="font-bold">
              Shop featured products
              <Arrow />
            </ButtonLink>
            <ButtonLink href="/shop" variant="secondary" size="lg">
              Browse all
            </ButtonLink>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            <li className="flex items-center gap-1.5">
              <CheckIcon className="size-4 text-success" />
              Free tracked shipping
            </li>
            <li className="flex items-center gap-1.5">
              <CheckIcon className="size-4 text-success" />
              {DAMAGE_CLAIM_DAYS}-day damage cover
            </li>
            <li className="flex items-center gap-1.5">
              <CheckIcon className="size-4 text-success" />
              PayPal or card
            </li>
          </ul>
        </div>

        <ul role="list" className="grid grid-cols-2 gap-3 sm:gap-4">
          {products.slice(0, 4).map((product, index) => (
            <li key={product.id}>
              <Link
                href={`/products/${product.slug}`}
                className="group relative block overflow-hidden rounded-lg border border-line bg-surface transition-shadow hover:shadow-card"
              >
                <ProductMedia
                  image={product.images[0]}
                  name={product.name}
                  decorative
                  zoomOnHover
                  preload={index === 0}
                  sizes="(min-width: 64rem) 270px, (min-width: 40rem) 45vw, 46vw"
                  className="rounded-none"
                />
                <span className="flex items-center justify-between gap-2 border-t border-line px-3 py-2 text-xs sm:text-sm">
                  <span className="truncate font-semibold">{product.name}</span>
                  <MarketPrice
                    as="span"
                    price={product.price}
                    marketPrices={product.marketPrices}
                    className="shrink-0 font-bold"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
