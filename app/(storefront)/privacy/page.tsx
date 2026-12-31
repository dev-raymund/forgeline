import Link from "next/link";
import { PolicyPage } from "@/components/policy/policy-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "What personal information FORGELINE collects, why, and who it's shared with.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <PolicyPage
      eyebrow="Privacy"
      title="Privacy policy"
      description="What we collect, why we need it, and who we share it with."
      updated="31 December 2026"
      sections={[
        {
          id: "collect",
          title: "What we collect",
          body: (
            <>
              <p>When you check out, you give us:</p>
              <ul>
                <li>your email address, and your phone number if you choose to add it;</li>
                <li>the recipient&apos;s name and delivery address;</li>
                <li>what you&apos;re buying.</li>
              </ul>
              <p>
                We pass these to PayPal to take your payment, and PayPal confirms what you paid. If you
                tick &quot;Remember these details&quot;, they&apos;re saved in your own browser so you
                don&apos;t have to type them again; untick it to remove them.
              </p>
              <p>
                When your payment is complete, we store your order details (your name, email,
                delivery address and the items you bought) so we can fulfil your order, show its
                progress on our order tracking page and help with any questions about it.
              </p>
              <p>
                We never see or store your card or bank details. PayPal handles the payment itself.
              </p>
              <p>
                If you contact us, we keep your message and email address so we can reply.
              </p>
            </>
          ),
        },
        {
          id: "browsing",
          title: "Browsing the site",
          body: (
            <>
              <p>
                Your cart is saved in your own browser (local storage) so it&apos;s still there when
                you come back. We don&apos;t use advertising cookies. Our hosting provider,
                Cloudflare, keeps standard technical logs, such as IP addresses, to run and protect
                the site.
              </p>
              <p>
                We use Cloudflare Web Analytics to count visits and see how quickly pages load. It
                shows us totals: the pages viewed, the site a visit came from, the country, and the
                type of device, browser and operating system.
              </p>
              <p>
                Cloudflare says this tool doesn&apos;t use cookies or local storage, doesn&apos;t
                track people over time, and discards the IP address instead of storing it with the
                analytics. You can read{" "}
                <a href="https://developers.cloudflare.com/speed/observatory/rum-beacon/">
                  Cloudflare&apos;s description of what it collects
                </a>
                .
              </p>
            </>
          ),
        },
        {
          id: "use",
          title: "How we use it",
          body: (
            <p>
              Only to process and deliver your order, send you order and shipping updates, handle
              refunds and support requests, and meet our legal and accounting obligations. We
              don&apos;t sell your information or use it for advertising.
            </p>
          ),
        },
        {
          id: "share",
          title: "Who we share it with",
          body: (
            <ul>
              <li>
                <strong>PayPal</strong>, to take your payment, under PayPal&apos;s own privacy
                policy.
              </li>
              <li>
                <strong>Our fulfilment partners</strong>, which pack and ship your order from their
                warehouses in China: your name, shipping address and what you ordered.
              </li>
              <li>
                <strong>Shipping carriers</strong>, which receive your name and address to deliver
                the parcel.
              </li>
              <li>
                <strong>Cloudflare</strong>, our hosting provider, which runs this website and counts
                visits for us.
              </li>
            </ul>
          ),
        },
        {
          id: "keep",
          title: "How long we keep it",
          body: (
            <p>
              We keep order records for as long as we need them for the order, any refund or
              dispute, and our tax and accounting records, then delete them.
            </p>
          ),
        },
        {
          id: "rights",
          title: "Your choices",
          body: (
            <p>
              You can ask to see, correct or delete the personal information we hold about you
              through our <Link href="/contact">contact page</Link>. We&apos;ll reply within 30 days.
              We may need to keep some order records where the law requires it.
            </p>
          ),
        },
      ]}
    />
  );
}
