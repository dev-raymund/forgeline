/**
 * LAUNCH CATALOG: the first product range (decided 27 Nov 2026).
 *
 * Product facts come only from the supplier listings: what the item is, its
 * material, colour or variant, sizes the listing states, and the packed
 * weight and size. Claims a listing makes that haven't been verified (for
 * example RFID blocking, "genuine leather", "airtight", "food-grade", steel
 * grade, insulation hours or charging speed) are deliberately left out until
 * samples or supplier documents confirm them.
 *
 * Photos are the suppliers' listing photos (27 Nov 2026), chosen to match the
 * variant sold and to show no other brand's logo. Where a photo shows other
 * colours, the alt text and description say which one is sold.
 *
 * Prices are in USD and include shipping: `price` is the US price and
 * `marketPrices.AU` the Australian one (decided 27 Nov 2026). They can change. No supplier
 * names, costs or margins belong in this file: the repository is public.
 *
 * Import this module only from `lib/catalog.ts`.
 */
import { money } from "@/lib/money";
import type { Product, ProductImage } from "@/lib/types";

/**
 * Display order for "Featured products" on the home page and the default
 * "Featured" sort (display only). Chosen for clear photos and a spread across
 * collections; it is not based on sales and must never be described as such.
 */
const featuredOrder: readonly string[] = [
  "packing-cubes-8-piece",
  "desk-mat-30x70",
  "foldable-laptop-stand",
  "passport-holder",
  "pilates-grip-socks",
  "braided-usb-c-cable",
  "phone-ring-holder",
];

/**
 * Products taken off sale. They stay in the data (status "archived") so
 * their history is kept, but every page, feed and sitemap skips them.
 * - silicone-stretch-lids (15 Dec 2026): the supplier photo shows another
 *   company's trademark moulded into a lid, and the listed colours don't
 *   match the photo. Off sale until a supplier confirms an unbranded item.
 * - screwdriver-set-32-in-1 (30 Dec 2026): the only photo shows a sticker with
 *   another company's brand name and web address. It was the only Tools
 *   product, so that collection is empty and unlisted for now.
 */
const archivedSlugs = new Set<string>(["silicone-stretch-lids", "screwdriver-set-32-in-1"]);

type LaunchProductInput = Omit<Product, "images" | "status" | "isDemo" | "featured"> & {
  readonly photoAlt: string;
};

function photo(slug: string, alt: string): ProductImage {
  return { src: `/images/products/${slug}.jpg`, alt, width: 1000, height: 1000 };
}

function launch({ photoAlt, ...product }: LaunchProductInput): Product {
  const rank = featuredOrder.indexOf(product.slug);
  return {
    ...product,
    ...(rank >= 0 ? { featured: rank + 1 } : {}),
    images: [photo(product.slug, photoAlt)],
    status: archivedSlugs.has(product.slug) ? "archived" : "published",
    isDemo: false,
  };
}

const usd = (dollars: number) => money(Math.round(dollars * 100), "USD");

/** Packed size is the supplier's shipping package, not the item itself. */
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
    marketPrices: { AU: usd(16.99) },
    shortDescription: "A two-layer zip case for chargers, cables and small tech.",
    description: [
      "A zip case with two compartments to keep chargers, cables and other small accessories apart.",
      "Made of Oxford cloth. Sold in navy; the photo also shows the other colours.",
    ],
    specifications: [
      { label: "Material", value: "Oxford cloth" },
      { label: "Colour", value: "Navy" },
      ...packed(120, "220 × 130 × 45"),
    ],
    photoAlt:
      "An open grey two-layer organizer case holding cables, with closed cases in grey, pink, navy and black below.",
  }),
  launch({
    id: "fl-gear-002",
    slug: "pop-up-card-holder",
    name: "Pop-Up Card Holder",
    category: "gear",
    price: usd(13.99),
    marketPrices: { AU: usd(14.99) },
    shortDescription: "A slim metal card holder with a one-button pop-up mechanism.",
    description: [
      "A slim metal card holder. Press the button and your cards fan out so you can pick the one you need.",
    ],
    specifications: [{ label: "Colour", value: "Black" }, ...packed(89, "117 × 82 × 33")],
    photoAlt: "A black metal card holder with cards fanned out of the top.",
  }),
  launch({
    id: "fl-gear-003",
    slug: "passport-holder",
    name: "Passport Holder",
    category: "gear",
    price: usd(15.99),
    marketPrices: { AU: usd(21.99) },
    shortDescription: "A slim case for your passport, cards and travel papers.",
    description: [
      "A slim case with one passport slot, four card slots and a hidden compartment.",
      "About 15 × 10 × 1 cm (5.9 × 3.9 × 0.4 in).",
    ],
    specifications: [
      { label: "Colour", value: "Black" },
      { label: "Slots", value: "1 passport, 4 cards, 1 hidden compartment" },
      { label: "Size", value: "15 × 10 × 1 cm (5.9 × 3.9 × 0.4 in)" },
      ...packed(74, "180 × 230 × 40"),
    ],
    photoAlt: "A plain black passport case held in one hand.",
  }),
  launch({
    id: "fl-gear-004",
    slug: "foldable-shoulder-bag",
    name: "Foldable Shoulder Bag",
    category: "gear",
    price: usd(14.99),
    marketPrices: { AU: usd(15.99) },
    shortDescription: "A light nylon tote that folds away small when you don't need it.",
    description: [
      "A lightweight nylon bag with a hand grip and a shoulder strap. It folds down small enough to keep in another bag or a pocket.",
    ],
    specifications: [
      { label: "Material", value: "Nylon" },
      { label: "Colour", value: "Beige" },
      ...packed(110, "80 × 60 × 50"),
    ],
    photoAlt: "A person carrying a beige nylon tote on the shoulder in a shopping arcade.",
  }),
  launch({
    id: "fl-gear-005",
    slug: "packing-cubes-8-piece",
    name: "Packing Cubes, 8-Piece Set",
    category: "gear",
    price: usd(26.99),
    marketPrices: { AU: usd(28.99) },
    shortDescription: "Eight zip and drawstring bags that sort a suitcase into clothes, shoes and toiletries.",
    description: [
      "A set of eight travel bags for sorting a suitcase: three zip packing cubes in different sizes, a zip pouch for underwear, a drawstring bag, a shoe bag, a small flat pouch and a toiletry bag with a see-through front.",
      "The bags fold flat when you're not using them. Sold in grey.",
    ],
    specifications: [
      { label: "Colour", value: "Grey" },
      { label: "In the pack", value: "8 bags" },
      {
        label: "Size",
        value:
          "Cube 40 × 30 × 12 cm (15.7 × 11.8 × 4.7 in); cube 30 × 28 × 12 cm (11.8 × 11 × 4.7 in); cube 30 × 20 × 12 cm (11.8 × 7.9 × 4.7 in); underwear pouch 28 × 20 × 12 cm (11 × 7.9 × 4.7 in); drawstring bag 36 × 27 cm (14.2 × 10.6 in); shoe bag 36 × 21 cm (14.2 × 8.3 in); flat pouch 27 × 12 cm (10.6 × 4.7 in); toiletry bag 26 × 15 × 9 cm (10.2 × 5.9 × 3.5 in)",
      },
      { label: "Packed weight", value: "480 g" },
    ],
    photoAlt:
      "A grey set of travel bags: four stacked zip cubes, a drawstring bag, a shoe bag and a toiletry bag with a clear front.",
  }),

  // Home
  launch({
    id: "fl-home-001",
    slug: "heat-change-ceramic-mug",
    name: "Heat-Change Ceramic Mug",
    category: "home",
    price: usd(24.99),
    marketPrices: { AU: usd(26.99) },
    shortDescription: "A black ceramic mug that reveals a printed scene when filled with a hot drink.",
    description: [
      "A ceramic mug with a heat-sensitive black finish. Pour in a hot drink and a printed 'Walk with me' scene appears.",
      "Arrives in its own foam-lined box.",
    ],
    specifications: [
      { label: "Material", value: "Ceramic" },
      { label: "Print", value: "'Walk with me'" },
      ...packed(420, "175 × 125 × 140"),
    ],
    photoAlt: "The same mug shown black when cold and with a printed scene when hot.",
  }),
  launch({
    id: "fl-home-002",
    slug: "silicone-stretch-lids",
    name: "Silicone Stretch Lids, Set of 3",
    category: "home",
    price: usd(16.99),
    marketPrices: { AU: usd(17.99) },
    shortDescription: "Three petal-shaped silicone lids in three sizes for cups and bowls.",
    description: [
      "Three petal-shaped silicone lids in three sizes that stretch over cups, bowls and containers.",
    ],
    specifications: [
      { label: "Material", value: "Silicone" },
      { label: "Colours", value: "Blue, red and clear" },
      { label: "In the set", value: "3 lids, 3 sizes" },
      ...packed(120, "150 × 150 × 30"),
    ],
    photoAlt: "Three petal-shaped silicone lids in pink, purple and blue.",
  }),
  launch({
    id: "fl-home-003",
    slug: "silicone-food-storage-bag",
    name: "Silicone Food Storage Bag",
    category: "home",
    price: usd(13.99),
    marketPrices: { AU: usd(14.99) },
    shortDescription: "A reusable silicone bag that stands up on its own.",
    description: ["A reusable silicone food storage bag with a flat base, so it stands upright when filled."],
    specifications: [
      { label: "Material", value: "Silicone" },
      { label: "Colour", value: "Transparent" },
      ...packed(95, "193 × 140 × 25"),
    ],
    photoAlt: "Four translucent silicone storage bags standing on a kitchen counter.",
  }),

  // Tech
  launch({
    id: "fl-tech-001",
    slug: "foldable-laptop-stand",
    name: "Foldable Laptop Stand",
    category: "tech",
    price: usd(29.99),
    marketPrices: { AU: usd(37.99) },
    shortDescription: "A folding iron laptop stand with non-slip pads.",
    description: [
      "A foldable iron stand that raises your laptop and folds flat when you're done.",
      "Four soft pads underneath and a ledge at the front keep the laptop from sliding. About 24.5 × 20 cm (9.6 × 7.9 in).",
    ],
    specifications: [
      { label: "Material", value: "Iron" },
      { label: "Colour", value: "Black" },
      { label: "Size", value: "24.5 × 20 cm (9.6 × 7.9 in)" },
      ...packed(730, "260 × 220 × 40"),
    ],
    photoAlt: "A laptop raised on a black mesh folding stand on a white desk.",
  }),
  launch({
    id: "fl-tech-002",
    slug: "braided-usb-c-cable",
    name: "Braided USB-C Cable",
    category: "tech",
    price: usd(10.99),
    marketPrices: { AU: usd(16.99) },
    shortDescription: "A nylon-braided USB-A to USB-C cable for charging and data.",
    description: ["A USB-A to USB-C cable with a braided nylon cover, for charging and data on USB-C phones."],
    specifications: [
      { label: "Connectors", value: "USB-A to USB-C" },
      { label: "Cover", value: "Braided nylon" },
      ...packed(44, "120 × 50 × 30"),
    ],
    photoAlt: "The USB-A and USB-C ends of a black braided cable with yellow and blue flecks.",
  }),
  launch({
    id: "fl-tech-003",
    slug: "magnetic-cable-clips",
    name: "Magnetic Cable Clips, Pack of 6",
    category: "tech",
    price: usd(13.99),
    marketPrices: { AU: usd(14.99) },
    shortDescription: "Six small magnetic clips that keep cables in place.",
    description: [
      "A pack of six small magnetic clips (about 2.2 × 2.2 × 1.6 cm each) that hold charging and data cables within reach.",
    ],
    specifications: [
      { label: "Colour", value: "Transparent white" },
      { label: "In the pack", value: "6 clips" },
      { label: "Clip size", value: "2.2 × 2.2 × 1.6 cm" },
      ...packed(55, "80 × 60 × 19"),
    ],
    photoAlt: "Six clear magnetic clips on a wooden desk, three holding cable ends.",
  }),
  launch({
    id: "fl-tech-004",
    slug: "phone-ring-holder",
    name: "Phone Ring Holder",
    category: "tech",
    price: usd(9.99),
    marketPrices: { AU: usd(14.99) },
    shortDescription: "A metal finger ring for the back of your phone.",
    description: [
      "A metal ring holder for the back of your phone, for a steadier one-handed grip.",
    ],
    specifications: [
      { label: "Material", value: "Metal" },
      { label: "Colour", value: "Black" },
      ...packed(30, "100 × 100 × 20"),
    ],
    photoAlt: "A black metal phone ring holder with the ring raised.",
  }),
  launch({
    id: "fl-tech-005",
    slug: "desk-mat-30x70",
    name: "Desk Mat, 30 × 70 cm",
    category: "tech",
    price: usd(17.99),
    marketPrices: { AU: usd(18.99) },
    shortDescription: "A long cloth-topped desk mat with room for a keyboard and mouse.",
    description: [
      "A 30 × 70 cm (11.8 × 27.6 in) desk mat, 2 mm thick, with a cloth top and a rubber base. It is long enough for a keyboard and a mouse side by side.",
      "Dark grey with a hexagon print that fades to blue at the corners.",
    ],
    specifications: [
      { label: "Material", value: "Rubber and cloth" },
      { label: "Colour", value: "Dark grey with a blue hexagon print" },
      { label: "Size", value: "30 × 70 cm (11.8 × 27.6 in), 2 mm thick" },
      ...packed(300, "320 × 90 × 30"),
    ],
    photoAlt:
      "A long dark grey desk mat with a blue hexagon pattern in two corners, with a white keyboard and mouse on top.",
  }),

  // Active
  launch({
    id: "fl-active-001",
    slug: "resistance-band",
    name: "Resistance Band, Light",
    category: "active",
    price: usd(12.99),
    marketPrices: { AU: usd(12.99) },
    shortDescription: "One light TPE exercise band for strength and stretching.",
    description: [
      "One TPE exercise loop band for strength training and stretching. Colours mark resistance levels: this is the yellow band, the lightest.",
      "The photo shows the full colour range; you receive one yellow band.",
    ],
    specifications: [
      { label: "Material", value: "TPE" },
      { label: "Colour", value: "Yellow" },
      { label: "Size", value: "2080 × 4.0 × 0.64 mm" },
      ...packed(89, "110 × 110 × 10"),
    ],
    photoAlt: "Coiled exercise bands in purple, green, blue, black, red and yellow.",
  }),
  launch({
    id: "fl-active-002",
    slug: "insulated-bottle-420",
    name: "Insulated Bottle, 420 ml",
    category: "active",
    price: usd(28.99),
    marketPrices: { AU: usd(30.99) },
    shortDescription: "A wide-mouth stainless steel vacuum bottle.",
    description: [
      "A 420 ml vacuum-insulated stainless steel bottle with a wide mouth. Sold in white; the photo shows other colours.",
    ],
    specifications: [
      { label: "Capacity", value: "420 ml" },
      { label: "Colour", value: "White" },
      ...packed(402, "237 × 88 × 88"),
    ],
    photoAlt: "Two people holding insulated bottles in pale blue and pink.",
  }),
  launch({
    id: "fl-active-003",
    slug: "collapsible-water-bottle",
    name: "Collapsible Water Bottle",
    category: "active",
    price: usd(16.99),
    marketPrices: { AU: usd(17.99) },
    shortDescription: "A silicone bottle with a screw-on lid that folds flat when empty.",
    description: [
      "A water bottle made of silicone and PP, with a screw-on lid and a carry handle. It folds flat when empty.",
      "Sold in light grey.",
    ],
    specifications: [
      { label: "Material", value: "Silicone and PP" },
      { label: "Colour", value: "Light grey" },
      ...packed(170, "95 × 90 × 70"),
    ],
    photoAlt: "Collapsible bottles in green, blue, grey and pink, shown open and folded flat.",
  }),
  launch({
    id: "fl-active-004",
    slug: "quick-dry-towel",
    name: "Quick-Dry Sports Towel",
    category: "active",
    price: usd(12.99),
    marketPrices: { AU: usd(14.99) },
    shortDescription: "A soft microfibre towel for the gym and travel.",
    description: [
      "A microfibre sports towel for the gym, running and travel. Sold in blue; the photo shows another colour.",
    ],
    specifications: [
      { label: "Material", value: "Microfibre" },
      { label: "Colour", value: "Blue" },
      ...packed(120, "180 × 220 × 20"),
    ],
    photoAlt: "A woman in a gym holding a purple microfibre towel behind her shoulders.",
  }),
  launch({
    id: "fl-active-005",
    slug: "speed-jump-rope",
    name: "Speed Jump Rope",
    category: "active",
    price: usd(15.99),
    marketPrices: { AU: usd(16.99) },
    shortDescription: "A steel-wire speed rope with aluminium handles.",
    description: [
      "A speed jump rope with a steel wire cable, aluminium alloy handles and bearings in each handle.",
      "Sold in black; the photo shows another colour.",
    ],
    specifications: [
      { label: "Cable", value: "Steel wire" },
      { label: "Handles", value: "Aluminium alloy" },
      { label: "Colour", value: "Black" },
      ...packed(160, "190 × 160 × 20"),
    ],
    photoAlt: "A purple speed jump rope with metal handles.",
  }),
  launch({
    id: "fl-active-006",
    slug: "pilates-grip-socks",
    name: "Pilates Grip Socks",
    category: "active",
    price: usd(12.99),
    marketPrices: { AU: usd(12.99) },
    shortDescription: "Cotton socks with silicone dots on the sole, for Pilates, yoga and barre.",
    description: [
      "One pair of cotton socks with cross straps over the top of the foot and silicone dots on the sole, made for Pilates, yoga and barre.",
      "One size, listed as fitting shoe sizes 35 to 40 (European sizing). Sold in grey.",
    ],
    specifications: [
      { label: "Material", value: "Main fabric 80% cotton; silicone dots" },
      { label: "Colour", value: "Grey" },
      { label: "Size", value: "One size (EU 35–40)" },
      { label: "In the pack", value: "1 pair" },
      ...packed(70, "120 × 100 × 30"),
    ],
    photoAlt: "The sole of a grey sock covered in grey silicone dots.",
  }),

  // Tools
  launch({
    id: "fl-tools-001",
    slug: "screwdriver-set-32-in-1",
    name: "Screwdriver Set, 32-in-1",
    category: "tools",
    price: usd(17.99),
    marketPrices: { AU: usd(24.99) },
    shortDescription: "A compact screwdriver set with interchangeable bits in a carry case.",
    description: [
      "A 32-piece screwdriver set in a carry case, for small repairs on electronics and around the home.",
    ],
    specifications: [{ label: "Pieces", value: "32" }, ...packed(245, "155 × 103 × 30")],
    photoAlt: "An orange and black case holding rows of screwdriver bits.",
  }),
];
