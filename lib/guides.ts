/**
 * Buying guides. Plain data only (no path aliases, no catalog import) so
 * lib/seo.ts, which next.config.ts imports, can list guide URLs in the sitemap.
 *
 * Product facts (name, material, colour, size, price) are NOT written here: the
 * guide page reads them from the catalog by slug, so they cannot drift. The
 * text here is general advice a reader can check for themselves.
 */
export interface GuideSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

export interface Guide {
  readonly slug: string;
  readonly title: string;
  /** Meta description and index-page summary. */
  readonly description: string;
  /** ISO date the guide was first published. */
  readonly published: string;
  readonly intro: readonly string[];
  /** The "What to look for" advice, in general terms. */
  readonly lookFor: readonly GuideSection[];
  /** Products in the order they appear; facts come from the catalog. */
  readonly products: readonly string[];
}

export const guides: readonly Guide[] = [
  {
    slug: "packing-tech-for-travel",
    title: "Packing tech for travel: keep chargers, cables, cards and passport organised",
    description:
      "A simple guide to packing chargers, cables, cards and your passport so they stay together and easy to find on a trip.",
    published: "2026-12-04",
    intro: [
      "Most travel stress starts with small things: a charger at the bottom of a bag, a card you can't find at the counter, a passport you keep checking for. None of it is hard to fix. A few well-chosen pieces and a little routine make packing quicker and keep the essentials where you expect them.",
      "This guide covers how to think about organising chargers, cables, cards and travel papers, then lists four items from our range that fit the job, with the facts from each product page.",
    ],
    lookFor: [
      {
        heading: "Start with a list of what you carry",
        paragraphs: [
          "Before buying anything, lay out what you actually take on a trip: phone charger, spare cable, power bank, earphones, cards, passport and boarding papers. Counting the items tells you how many compartments or slots you need, and stops you buying something too small.",
        ],
      },
      {
        heading: "Keep tech together, and keep it separate from papers",
        paragraphs: [
          "Cables tangle when they share a pocket with keys and coins. A single case with separate compartments keeps chargers apart from small accessories. Documents are better kept on their own, so you can reach your passport without emptying a bag.",
        ],
      },
      {
        heading: "Check the size before you buy",
        paragraphs: [
          "Compare the listed size with the biggest charger you own and with the pocket or bag where the item will live. A case that is a few centimetres too small is no use, so measure first rather than guessing.",
        ],
      },
      {
        heading: "Choose a spare bag that folds away",
        paragraphs: [
          "Souvenirs and shopping change how much you carry home. A bag that packs down small takes almost no space on the way out and is there when you need it.",
        ],
      },
    ],
    products: [
      "travel-cable-organizer-bag",
      "passport-holder",
      "pop-up-card-holder",
      "foldable-shoulder-bag",
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((guide) => guide.slug === slug);
}

export const guidePaths: readonly string[] = guides.map((guide) => `/guides/${guide.slug}`);
