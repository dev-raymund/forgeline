import Link from "next/link";
import { Arrow, ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { LockIcon, MailIcon, ShieldIcon, TruckIcon } from "@/components/ui/icons";
import {
  DAMAGE_CLAIM_DAYS,
  DELIVERY_ESTIMATE,
  DISPATCH_BUSINESS_DAYS,
  LOST_PARCEL_DAYS,
} from "@/lib/policy";
import { site } from "@/lib/site";

/** Four real promises, each backed by the shipping, returns or checkout pages. */
export function TrustStrip() {
  const items = [
    {
      icon: TruckIcon,
      title: "Free tracked shipping",
      body: "To the US and Australia, included in every price.",
      href: "/shipping",
    },
    {
      icon: ShieldIcon,
      title: `${DAMAGE_CLAIM_DAYS}-day damage cover`,
      body: "Damaged, faulty or wrong item? Replacement or full refund.",
      href: "/returns",
    },
    {
      icon: LockIcon,
      title: "PayPal & cards",
      body: "Secure checkout. Card details go to PayPal, never to us.",
    },
    {
      icon: MailIcon,
      title: "Real email support",
      body: site.contactEmail ? `Write to ${site.contactEmail}.` : "Use our contact page.",
      href: "/contact",
    },
  ];
  return (
    <section aria-label="Why shop with us" className="border-b border-line bg-surface">
      <Container>
        <ul className="grid grid-cols-1 gap-x-6 gap-y-5 py-6 sm:grid-cols-2 lg:grid-cols-4 lg:py-8">
          {items.map(({ icon: Icon, title, body, href }) => (
            <li key={title} className="flex gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-sunken text-success">
                <Icon className="size-5" />
              </span>
              <div className="text-sm">
                <p className="font-semibold">
                  {href ? (
                    <Link href={href} className="hover:underline hover:underline-offset-4">
                      {title}
                    </Link>
                  ) : (
                    title
                  )}
                </p>
                <p className="mt-0.5 text-muted">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/** Order → dispatch → delivery, with the timings from lib/policy.ts. */
export function HowItWorks() {
  const steps = [
    {
      title: "Place your order",
      body: "Add what you need and pay securely with PayPal or a card. Prices include tracked shipping.",
    },
    {
      title: `Ships within ${DISPATCH_BUSINESS_DAYS} business days`,
      body: "We aim to send every order within 3 business days of payment and email you a tracking number.",
    },
    {
      title: "Delivered to your door",
      body: `Usually ${DELIVERY_ESTIMATE.US} business days to the US and ${DELIVERY_ESTIMATE.AU} to Australia after it ships. Estimates, not guarantees.`,
    },
  ];
  return (
    <section aria-labelledby="how-title" className="bg-sunken">
      <Container className="py-section">
        <h2 id="how-title" className="text-headline font-extrabold">
          How it works
        </h2>
        <ol className="mt-6 grid gap-4 md:mt-8 md:grid-cols-3 md:gap-5">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-lg border border-line bg-surface p-5 md:p-6">
              <span
                aria-hidden="true"
                className="inline-flex size-9 items-center justify-center rounded-full bg-foreground font-heading text-sm font-bold text-white"
              >
                {index + 1}
              </span>
              <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

/** Answers taken from the shipping, returns and terms pages, with links to them. */
export function Faq() {
  const items = [
    {
      q: "How long does delivery take?",
      a: (
        <>
          We aim to send every order within {DISPATCH_BUSINESS_DAYS} business days of payment. Our
          partners estimate delivery at about {DELIVERY_ESTIMATE.US.replace("–", " to ")} business days
          to the United States and {DELIVERY_ESTIMATE.AU.replace("–", " to ")} business days to
          Australia after the parcel ships. These are estimates, not guarantees, and busy periods or
          customs checks can add time. Once your order ships, we&apos;ll email you a tracking number.
        </>
      ),
      link: { href: "/shipping", label: "Shipping details" },
    },
    {
      q: "Is shipping really included?",
      a: (
        <>
          Yes. Shipping is included in the product price, so there is no extra shipping charge at
          checkout. Because shipping to Australia costs more, some prices are higher when you choose
          Australia.
        </>
      ),
    },
    {
      q: "Will I pay import duties or taxes?",
      a: (
        <>
          Parcels are imported into your country, and customs may charge import duties, taxes or fees
          on delivery. This is most likely in the United States. Our prices don&apos;t include them,
          and the recipient pays any charges customs or the carrier collects.
        </>
      ),
      link: { href: "/shipping#duties", label: "Import duties and taxes" },
    },
    {
      q: "What if my order arrives damaged, wrong or not at all?",
      a: (
        <>
          If an item arrives damaged or faulty, or isn&apos;t what you ordered, tell us within{" "}
          {DAMAGE_CLAIM_DAYS} days of delivery and we&apos;ll send a replacement or give you a full
          refund for the affected item. If your parcel hasn&apos;t arrived {LOST_PARCEL_DAYS} days
          after it shipped, contact us. Because orders ship from overseas, we don&apos;t accept
          returns for change of mind.
        </>
      ),
      link: { href: "/returns", label: "Returns and refunds" },
    },
    {
      q: "How can I pay?",
      a: (
        <>
          Pay with PayPal or a debit or credit card through PayPal. Card details go to PayPal, never
          to us. Prices are in US dollars, and your order is accepted when your PayPal payment is
          completed and you see the confirmation.
        </>
      ),
      link: { href: "/terms", label: "Terms of sale" },
    },
  ];
  return (
    <section aria-labelledby="faq-title">
      <Container className="grid gap-6 py-section lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-14">
        <div>
          <h2 id="faq-title" className="text-headline font-extrabold">
            Questions, answered
          </h2>
          <p className="mt-2 text-base text-muted">
            Still unsure?{" "}
            <Link href="/contact" className="font-semibold text-foreground underline underline-offset-4">
              Contact us
            </Link>
            .
          </p>
        </div>
        <div className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {items.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 font-semibold marker:hidden hover:bg-sunken/60 sm:px-5 [&::-webkit-details-marker]:hidden">
                {item.q}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180"
                >
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </summary>
              <div className="px-4 pb-4 text-sm leading-relaxed text-muted sm:px-5">
                <p>{item.a}</p>
                {item.link && (
                  <Link
                    href={item.link.href}
                    className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-foreground underline-offset-4 hover:underline"
                  >
                    {item.link.label}
                    <Arrow className="size-3" />
                  </Link>
                )}
              </div>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function CtaBand() {
  return (
    <section aria-labelledby="cta-title" className="pb-section">
      <Container>
        <div className="flex flex-col items-start gap-5 rounded-xl bg-inverse px-6 py-10 text-on-inverse md:flex-row md:items-center md:justify-between md:px-10 md:py-12">
          <div>
            <h2 id="cta-title" className="text-headline font-extrabold text-white">
              Find something useful today
            </h2>
            <p className="mt-2 max-w-xl text-on-inverse-muted">
              Free tracked shipping to the US and Australia on every order.
            </p>
          </div>
          <ButtonLink href="/shop" variant="accent" size="lg" className="shrink-0 font-bold">
            Shop all products
            <Arrow />
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
