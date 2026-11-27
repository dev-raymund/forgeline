/**
 * LAUNCH CATALOG: the first product range (decided 27 Nov 2026).
 *
 * Product facts come only from the supplier listings: what the item is, its
 * colour or variant, and its packed weight and size. Claims a listing makes
 * that haven't been verified (for example RFID blocking, "airtight", steel
 * grade or charging speed) are deliberately left out until samples or
 * supplier documents confirm them.
 *
 * Prices are preview prices in USD. They come from the private margin model
 * and can change before launch. No supplier names, costs or margins belong in
 * this file: the repository is public.
 *
 * There are no product photos yet, so every product renders the placeholder
 * tile. Import this module only from `lib/catalog.ts`.
 */
import { money } from "@/lib/money";
import type { Product } from "@/lib/types";

type LaunchProductInput = Omit<Product, "images" | "status" | "isDemo">;

function launch(product: LaunchProductInput): Product {
  return { images: [], status: "published", ...product, isDemo: false };
}

const usd = (dollars: number) => money(Math.round(dollars * 100), "USD");

/** Shared note: packed size is the supplier's shipping package, not the item. */
const packed = (grams: number, mm: string) => [
  { label: "Packed weight", value: `${grams} g` },
  { label: "Packed size", value: `${mm} mm` },
];

export const launchProducts: readonly Product[] = [
  // Gear
  launch({
    id: "fl-gear-001",
    slug: "travel-cable-organizer-bag",
    name: "Travel Cable Organizer Bag",
    category: "gear",
    price: usd(12.99),
    shortDescription: "A zip bag for keeping chargers and cables together when you travel.",
    description: [
      "A compact organizer bag for cables, chargers and other small travel tech.",
    ],
    specifications: [{ label: "Colour", value: "Navy" }, ...packed(120, "220 × 130 × 45")],
  }),
  launch({
    id: "fl-gear-002",
    slug: "pop-up-card-holder",
    name: "Pop-Up Card Holder",
    category: "gear",
    price: usd(13.99),
    shortDescription: "A slim metal card holder with a pop-up mechanism.",
    description: [
      "A slim metal card holder. A pop-up mechanism pushes your cards out so you can pick the one you need.",
    ],
    specifications: [{ label: "Colour", value: "Black" }, ...packed(89, "117 × 82 × 33")],
  }),
  launch({
    id: "fl-gear-003",
    slug: "passport-holder",
    name: "Passport Holder",
    category: "gear",
    price: usd(15.99),
    shortDescription: "A case that keeps your passport and ID together.",
    description: ["A case for your passport and ID cards."],
    specifications: [{ label: "Colour", value: "Black" }, ...packed(74, "180 × 230 × 40")],
  }),
  launch({
    id: "fl-gear-004",
    slug: "foldable-daypack",
    name: "Foldable Daypack",
    category: "gear",
    price: usd(14.99),
    shortDescription: "A lightweight shoulder backpack that folds away when you don't need it.",
    description: [
      "A foldable backpack carried on the shoulders. It folds down small enough to pack inside other luggage.",
    ],
    specifications: [{ label: "Colour", value: "Beige" }, ...packed(110, "80 × 60 × 50")],
  }),

  // Home
  launch({
    id: "fl-home-001",
    slug: "heat-change-ceramic-mug",
    name: "Heat-Change Ceramic Mug",
    category: "home",
    price: usd(24.99),
    shortDescription: "A ceramic mug whose design changes colour with a hot drink.",
    description: [
      "A ceramic mug with a thermochromic finish: the design changes as the mug warms up with a hot drink.",
    ],
    specifications: [{ label: "Material", value: "Ceramic" }, ...packed(420, "175 × 125 × 140")],
  }),
  launch({
    id: "fl-home-002",
    slug: "silicone-stretch-lids",
    name: "Silicone Stretch Lids, Set of 3",
    category: "home",
    price: usd(16.99),
    shortDescription: "Three stretchy silicone covers for bowls and containers.",
    description: [
      "A set of three silicone lids that stretch over bowls and containers to cover food.",
    ],
    specifications: [
      { label: "Colours", value: "Blue, red and clear" },
      { label: "In the set", value: "3 lids" },
      ...packed(120, "150 × 150 × 30"),
    ],
  }),
  launch({
    id: "fl-home-003",
    slug: "silicone-food-storage-bag",
    name: "Silicone Food Storage Bag",
    category: "home",
    price: usd(13.99),
    shortDescription: "A reusable silicone bag that stands up on its own.",
    description: ["A reusable silicone food storage bag that stands upright when filled."],
    specifications: [{ label: "Colour", value: "Transparent" }, ...packed(95, "193 × 140 × 25")],
  }),

  // Tech
  launch({
    id: "fl-tech-001",
    slug: "foldable-laptop-stand",
    name: "Foldable Laptop Stand",
    category: "tech",
    price: usd(29.99),
    shortDescription: "A laptop stand that folds flat for your bag.",
    description: ["A foldable stand that raises your laptop and folds flat when you're done."],
    specifications: [{ label: "Colour", value: "Black" }, ...packed(730, "260 × 220 × 40")],
  }),
  launch({
    id: "fl-tech-002",
    slug: "braided-usb-c-cable",
    name: "Braided USB-C Cable",
    category: "tech",
    price: usd(10.99),
    shortDescription: "A nylon-braided USB Type-C cable for charging and data.",
    description: ["A USB Type-C cable with a braided nylon cover, for charging and data."],
    specifications: [{ label: "Cover", value: "Braided nylon" }, ...packed(44, "120 × 50 × 30")],
  }),
  launch({
    id: "fl-tech-003",
    slug: "magnetic-cable-clips",
    name: "Magnetic Cable Clips, Pack of 6",
    category: "tech",
    price: usd(13.99),
    shortDescription: "Six magnetic clips that keep cables in place on your desk.",
    description: ["A pack of six magnetic clips for keeping cables tidy and within reach."],
    specifications: [
      { label: "Colour", value: "Transparent white" },
      { label: "In the pack", value: "6 clips" },
      ...packed(55, "80 × 60 × 19"),
    ],
  }),
  launch({
    id: "fl-tech-004",
    slug: "phone-stand",
    name: "Phone Stand",
    category: "tech",
    price: usd(9.99),
    shortDescription: "A compact stand that holds your phone upright.",
    description: ["A small stand that holds your phone upright on a desk or table."],
    specifications: [{ label: "Colour", value: "Black" }, ...packed(30, "100 × 100 × 20")],
  }),

  // Active
  launch({
    id: "fl-active-001",
    slug: "resistance-band",
    name: "Resistance Band",
    category: "active",
    price: usd(12.99),
    shortDescription: "A TPE exercise band for strength training.",
    description: ["An exercise band made of TPE for strength and stretching workouts."],
    specifications: [
      { label: "Material", value: "TPE" },
      { label: "Colour", value: "Yellow" },
      { label: "Size", value: "2080 × 4.0 × 0.64 mm" },
      ...packed(89, "110 × 110 × 10"),
    ],
  }),
  launch({
    id: "fl-active-002",
    slug: "insulated-bottle-420",
    name: "Insulated Bottle, 420 ml",
    category: "active",
    price: usd(28.99),
    shortDescription: "A wide-mouth stainless steel vacuum bottle.",
    description: ["A portable vacuum-insulated stainless steel bottle with a wide mouth."],
    specifications: [
      { label: "Capacity", value: "420 ml" },
      { label: "Colour", value: "White" },
      ...packed(402, "237 × 88 × 88"),
    ],
  }),
  launch({
    id: "fl-active-003",
    slug: "collapsible-water-bottle",
    name: "Collapsible Water Bottle",
    category: "active",
    price: usd(16.99),
    shortDescription: "A silicone bottle with a handle that folds down when empty.",
    description: ["A silicone water bottle with a carry handle. It collapses to save space when empty."],
    specifications: [{ label: "Colour", value: "Light grey" }, ...packed(170, "95 × 90 × 70")],
  }),
  launch({
    id: "fl-active-004",
    slug: "quick-dry-towel",
    name: "Quick-Dry Sports Towel",
    category: "active",
    price: usd(12.99),
    shortDescription: "A microfibre towel for sport and travel.",
    description: ["A microfibre sports towel for the gym, outdoors and travel."],
    specifications: [
      { label: "Material", value: "Microfibre" },
      { label: "Colour", value: "Blue" },
      ...packed(120, "180 × 220 × 20"),
    ],
  }),
  launch({
    id: "fl-active-005",
    slug: "speed-jump-rope",
    name: "Speed Jump Rope",
    category: "active",
    price: usd(15.99),
    shortDescription: "A wire speed rope for cardio training.",
    description: ["A jump rope with a metal wire cable, made for fast skipping."],
    specifications: [{ label: "Colour", value: "Black" }, ...packed(160, "190 × 160 × 20")],
  }),

  // Tools
  launch({
    id: "fl-tools-001",
    slug: "screwdriver-set-32-in-1",
    name: "Screwdriver Set, 32-in-1",
    category: "tools",
    price: usd(17.99),
    shortDescription: "A compact screwdriver set with interchangeable bits.",
    description: ["A 32-piece screwdriver set for small repairs around the home."],
    specifications: [{ label: "Pieces", value: "32" }, ...packed(245, "155 × 103 × 30")],
  }),
];
