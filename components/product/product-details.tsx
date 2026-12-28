import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { SectionHeading } from "@/components/ui/section-heading";
import { getCollection, getProduct, getRelatedProducts } from "@/lib/catalog";
import { AddToCart } from "./add-to-cart";
import { ProductGrid } from "./product-grid";
import { MarketPrice } from "./market-price";
import { ProductGallery } from "./product-gallery";
import { DeliveryEstimate, PurchaseNotes, ShippingIncluded } from "./purchase-notes";
import { productJsonLd, serializeJsonLd } from "@/lib/structured-data";

/**
 * Product detail content. Reads the URL param inside the page's Suspense
 * boundary so the surrounding route stays in the shared App Shell.
 */
export async function ProductDetails({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [collection, related] = await Promise.all([
    getCollection(product.category),
    getRelatedProducts(product, 4),
  ]);
  const collectionName = collection?.name ?? "";
  const primaryImage = product.images[0];

  return (
    <>
      {!product.isDemo && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(productJsonLd(product)),
          }}
        />
      )}
      <div className="pt-6 md:pt-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Shop", href: "/shop" },
            { label: collectionName, href: `/collections/${product.category}` },
            { label: product.name },
          ]}
        />
      </div>

      <article className="grid gap-8 pb-section pt-5 md:pt-6 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-14 xl:gap-20">
        <div>
          <div className="relative lg:sticky lg:top-24">
            <ProductGallery images={product.images} name={product.name} />
            {product.isDemo && (
              <Badge className="absolute left-3 top-3">Demo product</Badge>
            )}
          </div>
        </div>

        <div className="max-w-xl">
          <Link
            href={`/collections/${product.category}`}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-muted transition-colors hover:text-foreground"
          >
            {collectionName}
          </Link>
          <h1 className="text-title font-extrabold md:text-[2.25rem] md:leading-[1.1]">
            {product.name}
          </h1>
          <MarketPrice
            price={product.price}
            marketPrices={product.marketPrices}
            className="mt-3 text-[1.75rem] font-extrabold"
          />
          <ShippingIncluded />
          <p className="mt-4 text-base text-muted">{product.shortDescription}</p>

          <div className="mt-6">
            <DeliveryEstimate />
          </div>

          <div className="mt-6">
            <AddToCart
              productId={product.id}
              name={product.name}
              image={primaryImage}
              price={product.price}
              marketPrices={product.marketPrices}
              variants={product.variants ?? []}
            />
            <PurchaseNotes />
          </div>

          <section aria-labelledby="product-details" className="mt-8 border-t border-line pt-6">
            <h2 id="product-details" className="text-lg font-bold">
              Details
            </h2>
            <div className="mt-3 space-y-3 text-base leading-relaxed text-muted">
              {product.description.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          {(Boolean(product.specifications?.length) || product.sku) && (
            <section
              aria-labelledby="product-specifications"
              className="mt-8 border-t border-line pt-6"
            >
              <h2 id="product-specifications" className="text-lg font-bold">
                Specifications
              </h2>
              <dl className="mt-3 overflow-hidden rounded-lg border border-line bg-surface text-sm">
                {product.specifications?.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-3 gap-4 border-b border-line px-4 py-3 last:border-b-0"
                  >
                    <dt className="text-muted">{spec.label}</dt>
                    <dd className="col-span-2 space-y-1 font-medium">
                      {/* Values that list several items ("a; b; c") read as one line each. */}
                      {spec.value.split("; ").map((part) => (
                        <span key={part} className="block first-letter:uppercase">
                          {part}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
                {product.sku && (
                  <div className="grid grid-cols-3 gap-4 px-4 py-3">
                    <dt className="text-muted">SKU</dt>
                    <dd className="col-span-2 font-mono text-xs leading-5">{product.sku}</dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          {product.isDemo && (
            <p className="mt-8 rounded-md border-l-2 border-accent bg-surface p-4 text-xs leading-relaxed text-muted">
              This is a demo product. Its details are illustrative and will
              be confirmed, or replaced, once sourcing and pricing are
              complete. It cannot be purchased yet.
            </p>
          )}
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-products" className="border-t border-line py-section">
          <SectionHeading
            id="related-products"
            title="You may also like"
            action={{ href: "/shop", label: "Shop all" }}
          />
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
