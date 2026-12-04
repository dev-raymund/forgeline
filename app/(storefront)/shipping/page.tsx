import Link from "next/link";
import { PolicyPage } from "@/components/policy/policy-page";
import { pageMetadata } from "@/lib/metadata";
import { faqJsonLd, shippingFaq } from "@/lib/shipping-faq";
import { serializeJsonLd } from "@/lib/structured-data";

export const metadata = pageMetadata({
  title: "Shipping",
  description: "Where FORGELINE ships, how long delivery takes and what it costs.",
  path: "/shipping",
});

export default function ShippingPage() {
  return (
    <PolicyPage
      eyebrow="Shipping"
      title="Shipping and delivery"
      description="Where we ship, how long it takes and what you pay."
      updated="27 November 2026"
      sections={[
        {
          id: "where",
          title: "Where we ship",
          body: (
            <p>
              We currently ship to addresses in the <strong>United States</strong> and{" "}
              <strong>Australia</strong>. Choose your country in the cart; checkout only takes
              payment when your PayPal delivery address is in the country you chose. We don&apos;t
              ship to other countries yet.
            </p>
          ),
        },
        {
          id: "cost",
          title: "Shipping cost",
          body: (
            <p>
              Shipping is <strong>included in the product price</strong>, so there is no extra
              shipping charge at checkout. Because shipping to Australia costs more, some prices are
              higher when you choose Australia in the cart.
            </p>
          ),
        },
        {
          id: "time",
          title: "How long it takes",
          body: (
            <>
              <p>
                Your order ships from our fulfilment partners&apos; warehouses in China. We aim to
                send every order within <strong>3 business days</strong> of payment.
              </p>
              <p>
                Our partners estimate delivery at about <strong>7 to 15 business days</strong> to
                the United States and <strong>8 to 15 business days</strong> to Australia after the
                parcel ships. These are estimates, not guarantees, and busy periods or customs checks
                can add time.
              </p>
              <p>
                If we can&apos;t ship your order within <strong>30 days</strong> of payment, we&apos;ll
                tell you and offer you the choice of a full refund.
              </p>
            </>
          ),
        },
        {
          id: "tracking",
          title: "Tracking",
          body: (
            <p>
              Once your order ships, we&apos;ll email you a tracking number to the email address on
              your PayPal payment.
            </p>
          ),
        },
        {
          id: "duties",
          title: "Import duties and taxes",
          body: (
            <p>
              Parcels are imported into your country, and{" "}
              <strong>customs may charge import duties, taxes or fees</strong> on delivery. This is
              most likely in the United States. Our prices don&apos;t include them, and the
              recipient pays any charges customs or the carrier collects.
            </p>
          ),
        },
        {
          id: "problems",
          title: "Late, lost or damaged parcels",
          body: (
            <p>
              See our <Link href="/returns">returns and refunds policy</Link> for what happens if a
              parcel doesn&apos;t arrive or arrives damaged.
            </p>
          ),
        },
        {
          id: "faq",
          title: "Frequently asked questions",
          body: (
            <>
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd()) }}
              />
              <dl className="space-y-6">
                {shippingFaq.map(({ q, a }) => (
                  <div key={q}>
                    <dt className="font-semibold text-foreground">{q}</dt>
                    <dd className="mt-1">{a}</dd>
                  </div>
                ))}
              </dl>
            </>
          ),
        },
      ]}
    />
  );
}
