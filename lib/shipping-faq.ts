import {
  DAMAGE_CLAIM_DAYS,
  DELIVERY_ESTIMATE,
  DISPATCH_BUSINESS_DAYS,
  LOST_PARCEL_DAYS,
} from "./policy";

/**
 * Questions for the /shipping FAQ. Every answer restates a fact already on the
 * shipping, returns or terms pages; change those pages and this list together.
 * Plain strings, so the same text feeds the visible list and the FAQPage data.
 */
export const shippingFaq: readonly { readonly q: string; readonly a: string }[] = [
  {
    q: "Which countries do you ship to?",
    a: "We currently ship to addresses in the United States and Australia. We don't ship to other countries yet.",
  },
  {
    q: "Is shipping included in the price?",
    a: "Yes. Shipping is included in the product price, so there is no extra shipping charge at checkout. Because shipping to Australia costs more, some prices are higher when you choose Australia in the cart.",
  },
  {
    q: "How long will my order take?",
    a: `We aim to send every order within ${DISPATCH_BUSINESS_DAYS} business days of payment. Our partners estimate delivery at about ${DELIVERY_ESTIMATE.US.replace("–", " to ")} business days to the United States and ${DELIVERY_ESTIMATE.AU.replace("–", " to ")} business days to Australia after the parcel ships. These are estimates, not guarantees, and busy periods or customs checks can add time.`,
  },
  {
    q: "Will I get a tracking number?",
    a: "Yes. Once your order ships, we'll email you a tracking number to the email address on your PayPal payment.",
  },
  {
    q: "Will I have to pay import duties or taxes?",
    a: "Customs may charge import duties, taxes or fees on delivery, most likely in the United States. Our prices don't include them, and the recipient pays any charges customs or the carrier collects.",
  },
  {
    q: "Can I cancel my order?",
    a: "You can cancel for a full refund any time before your order ships. Once it has shipped, it can't be cancelled.",
  },
  {
    q: "What if my item arrives damaged, faulty or wrong?",
    a: `Tell us within ${DAMAGE_CLAIM_DAYS} days of delivery, with your order reference and clear photos or a short video. Once we've checked it, we'll send a replacement or give you a full refund for the affected item.`,
  },
  {
    q: "What if my parcel doesn't arrive?",
    a: `If your parcel hasn't arrived ${LOST_PARCEL_DAYS} days after it shipped, contact us. If tracking doesn't show it as delivered, we'll send a replacement or give you a full refund.`,
  },
];

export function faqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: shippingFaq.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}
