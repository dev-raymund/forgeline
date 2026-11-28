import Link from "next/link";
import { PolicyPage } from "@/components/policy/policy-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Returns and refunds",
  description: "What FORGELINE does if an order arrives damaged, wrong, late or not at all.",
  path: "/returns",
});

export default function ReturnsPage() {
  return (
    <PolicyPage
      eyebrow="Returns"
      title="Returns and refunds"
      description="If something goes wrong with your order, here's how we put it right."
      updated="27 November 2026"
      sections={[
        {
          id: "damaged",
          title: "Damaged, faulty or wrong items",
          body: (
            <>
              <p>
                If an item arrives damaged or faulty, or isn&apos;t what you ordered, tell us within{" "}
                <strong>30 days of delivery</strong>. Send your order reference and clear photos or a
                short video of the problem through our <Link href="/contact">contact page</Link>.
              </p>
              <p>
                Once we&apos;ve checked it, we&apos;ll send a <strong>replacement</strong> or give you a{" "}
                <strong>full refund</strong> for the affected item. We usually won&apos;t ask you to
                send it back; if we do, we pay the return postage.
              </p>
            </>
          ),
        },
        {
          id: "not-arrived",
          title: "Parcels that don't arrive",
          body: (
            <p>
              If your parcel hasn&apos;t arrived <strong>45 days after it shipped</strong>, contact us.
              If tracking doesn&apos;t show it as delivered, we&apos;ll send a replacement or give you a
              full refund. If tracking shows it was delivered but you can&apos;t find it, contact us
              and we&apos;ll look into it with the carrier.
            </p>
          ),
        },
        {
          id: "cancel",
          title: "Cancelling an order",
          body: (
            <p>
              You can cancel for a full refund any time <strong>before your order ships</strong>. Once
              it has shipped, it can&apos;t be cancelled.
            </p>
          ),
        },
        {
          id: "change-of-mind",
          title: "Change of mind",
          body: (
            <p>
              Because orders ship from overseas, we don&apos;t accept returns for change of mind,
              such as ordering the wrong size or colour. This doesn&apos;t affect any rights you have
              under the consumer laws that apply to you.
            </p>
          ),
        },
        {
          id: "how",
          title: "How refunds are paid",
          body: (
            <p>
              Refunds go back to the original payment through PayPal. PayPal usually shows the refund
              within a few days; how long your card or bank takes after that depends on them.
            </p>
          ),
        },
      ]}
    />
  );
}
