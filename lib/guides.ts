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
  {
    slug: "tidy-desk-setup",
    title: "A tidier laptop desk setup: stand, cables and a few small helpers",
    description:
      "A short guide to a tidier laptop desk: choosing a stand, keeping cables in reach and a few small extras, with facts from each product page.",
    published: "2026-12-07",
    intro: [
      "A desk rarely needs a full makeover to feel calmer. Most of the clutter comes from a handful of things: a laptop lying flat, cables slipping off the edge and a phone that is always in your hand. Small changes to those three go a long way.",
      "This guide covers how to think about a tidier laptop desk, then lists four items from our range with the facts from each product page.",
    ],
    lookFor: [
      {
        heading: "Measure your laptop before choosing a stand",
        paragraphs: [
          "Check your laptop's length, width and weight against the size listed for a stand. A stand that is clearly smaller than your laptop will not support it well, so measure first rather than guessing. Also look at whether it folds, since a flat stand is easy to put away in a bag or drawer.",
        ],
      },
      {
        heading: "Decide where your cables should rest",
        paragraphs: [
          "Cables fall behind the desk when they have nothing to hold them. Think about where each cable should end up: charger on the left, data cable on the right, for example. Then pick something that holds the end in place so you can find it without looking.",
        ],
      },
      {
        heading: "Check the connectors",
        paragraphs: [
          "Cables differ at each end. Before buying, look at the plug on your charger or computer and the port on your phone, and compare them with the connectors listed. A cable with the wrong ends is only more clutter.",
        ],
      },
      {
        heading: "Keep the set small",
        paragraphs: [
          "Every extra accessory is one more thing to store. Choose the few pieces you will use every day and leave the rest out.",
        ],
      },
    ],
    products: [
      "foldable-laptop-stand",
      "magnetic-cable-clips",
      "braided-usb-c-cable",
      "phone-ring-holder",
    ],
  },
  {
    slug: "low-waste-kitchen-storage",
    title: "Reusable kitchen storage: alternatives to cling film and single-use bags",
    description:
      "A short guide to reusable food storage and drink bottles for the kitchen and on the go, with facts from each product page.",
    published: "2026-12-16",
    intro: [
      "Cling film, sandwich bags and disposable bottles are convenient, but they are bought again and again. Many kitchens use reusable versions of the same things instead: a bag you wash and refill, a bottle you carry every day.",
      "This guide covers how to think about reusable storage and bottles, then lists three items from our range with the facts from each product page.",
    ],
    lookFor: [
      {
        heading: "Start with what you actually store",
        paragraphs: [
          "Look at what you wrap or bag in a normal week: leftovers, snacks, cut fruit, a packed lunch. Choosing something that suits those jobs is more useful than buying a large set that sits in a drawer.",
        ],
      },
      {
        heading: "Check the size against your fridge and bag",
        paragraphs: [
          "Compare the listed size with the shelf, door or bag where the item will live. Something that does not fit your fridge or your daily bag tends to get left at home, so measure first rather than guessing.",
        ],
      },
      {
        heading: "Read the care instructions",
        paragraphs: [
          "Reusable items only stay useful if you can keep them clean. Check how the maker says to wash each one and whether it suits hot food or drinks, and follow those instructions rather than assuming.",
        ],
      },
      {
        heading: "Think about size when empty",
        paragraphs: [
          "A bottle you carry all day takes up room in a bag. If space is tight, look at whether an item folds flat, and compare its listed capacity with how much you really drink between refills.",
        ],
      },
    ],
    products: [
      "silicone-food-storage-bag",
      "insulated-bottle-420",
      "collapsible-water-bottle",
    ],
  },
  {
    slug: "home-workout-starter-kit",
    title: "A small home workout kit: jump rope, resistance band and towel",
    description:
      "A short guide to putting together a small kit for cardio and stretching at home, with facts from each product page.",
    published: "2026-12-18",
    intro: [
      "You do not need a room full of equipment to move at home. A few small items that live in a drawer or a bag are enough for a simple routine of cardio and stretching, and they are easy to take with you when you travel.",
      "This guide covers how to think about a compact home kit, then lists three items from our range with the facts from each product page.",
    ],
    lookFor: [
      {
        heading: "Start with the space you have",
        paragraphs: [
          "Check the floor and ceiling where you plan to exercise. Skipping needs clear space around you and enough height overhead, so test the spot with your arms raised before you buy anything.",
        ],
      },
      {
        heading: "Choose items that match your plan",
        paragraphs: [
          "Decide what you want to do first: short bursts of cardio, gentle stretching, or both. Buy for that plan rather than for a long wish list, and add pieces later if you find you use what you have.",
          "Writing the plan down in a line or two, such as how many days a week and for how long, makes it easier to see which items you really need.",
        ],
      },
      {
        heading: "Read the size and the description",
        paragraphs: [
          "Compare the listed length or size with how you will use the item, and read what the seller says about it. Bands are often sold in several strengths, so check which one the listing actually includes.",
        ],
      },
      {
        heading: "Keep it easy to store and carry",
        paragraphs: [
          "Small items that fit in one bag are more likely to be used. Pick a spot where the kit lives so it is ready when you are, and remember a towel for afterwards.",
          "If you travel, check the listed sizes against your luggage before you pack, so the kit does not push out something you need more.",
        ],
      },
    ],
    products: ["speed-jump-rope", "resistance-band", "quick-dry-towel"],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((guide) => guide.slug === slug);
}

export const guidePaths: readonly string[] = guides.map((guide) => `/guides/${guide.slug}`);
