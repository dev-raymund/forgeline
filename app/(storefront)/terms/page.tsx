import Link from "next/link";
import { PolicyPage } from "@/components/policy/policy-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Terms of sale",
  description: "The terms that apply when you buy from FORGELINE.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <PolicyPage
      eyebrow="Terms"
      title="Terms of sale"
      description="The terms that apply when you buy from FORGELINE."
      updated="27 November 2026"
      sections={[
        {
          id: "who",
          title: "Who we are",
          body: (
            <p>
              FORGELINE is an independent online store run from the Philippines. You can reach us
              through our <Link href="/contact">contact page</Link>.
            </p>
          ),
        },
        {
          id: "orders",
          title: "Orders and prices",
          body: (
            <>
              <p>
                Prices are in US dollars and include shipping to the country you choose in the cart
                (the United States or Australia). Your order is
                accepted when your PayPal payment is completed and you see the confirmation.
              </p>
              <p>
                If an item turns out to be unavailable, or a price was shown in error, we&apos;ll
                contact you and refund that item in full.
              </p>
            </>
          ),
        },
        {
          id: "products",
          title: "Products",
          body: (
            <p>
              We describe products using details from our suppliers. Photos show the product, and
              where a photo shows other colours, the description says which one you receive. Small
              differences in colour or finish can occur.
            </p>
          ),
        },
        {
          id: "delivery",
          title: "Delivery, duties and returns",
          body: (
            <p>
              Delivery, import duties and estimated delivery times are covered on our{" "}
              <Link href="/shipping">shipping page</Link>. What happens if something goes wrong is
              covered by our <Link href="/returns">returns and refunds policy</Link>.
            </p>
          ),
        },
        {
          id: "privacy",
          title: "Your information",
          body: (
            <p>
              We handle your personal information as described in our{" "}
              <Link href="/privacy">privacy policy</Link>.
            </p>
          ),
        },
        {
          id: "law",
          title: "Your rights",
          body: (
            <p>
              Nothing in these terms limits rights you have under the consumer protection laws of
              the country you live in. If any part of these terms can&apos;t be enforced, the rest
              still applies.
            </p>
          ),
        },
      ]}
    />
  );
}
