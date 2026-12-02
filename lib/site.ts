export interface SiteConfig {
  readonly name: string;
  readonly tagline: string;
  readonly message: string;
  readonly description: string;
  readonly url: string;
  readonly locale: string;
  /** Public support address (forwards to the owner through Cloudflare Email Routing). */
  readonly contactEmail?: string;
  /** Public social profiles shown in the footer and in Organization structured data. */
  readonly social?: readonly { readonly label: string; readonly href: string }[];
}

export const site: SiteConfig = {
  name: "FORGELINE",
  tagline: "Built for Everyday.",
  message: "Everyday essentials. Better chosen.",
  description:
    "Discover thoughtfully selected everyday essentials for your home, work, travel and active lifestyle.",
  url: "https://forgeline.live",
  locale: "en_US",
  contactEmail: "hello@forgeline.live",
  social: [{ label: "TikTok", href: "https://www.tiktok.com/@forgeline.live" }],
};

export interface NavLink {
  readonly href: string;
  readonly label: string;
}

export const companyLinks: readonly NavLink[] = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/shipping", label: "Shipping" },
  { href: "/returns", label: "Returns" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];
