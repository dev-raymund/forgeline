import Link from "next/link";
import { Container } from "@/components/ui/container";
import { LockIcon } from "@/components/ui/icons";
import { Wordmark } from "@/components/ui/wordmark";
import { getStockedCollections } from "@/lib/catalog";
import { site, type NavLink } from "@/lib/site";

/**
 * Inlined at build time from next.config.ts. Reading the clock during render
 * would require a cached scope with a revalidation period, which would make
 * every page regenerate on a schedule. The year updates on the next deploy.
 */
const copyrightYear = process.env.FORGELINE_BUILD_YEAR;

const linkClass =
  "inline-flex min-h-9 items-center text-sm text-on-inverse transition-colors hover:text-white hover:underline hover:underline-offset-4";
const headingClass = "text-eyebrow font-semibold uppercase text-on-inverse-muted";

const helpLinks: readonly NavLink[] = [
  { href: "/shipping", label: "Shipping" },
  { href: "/returns", label: "Returns" },
  { href: "/track", label: "Track my order" },
  { href: "/contact", label: "Contact" },
];

const companyLinks: readonly NavLink[] = [
  { href: "/about", label: "About" },
  { href: "/guides", label: "Guides" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

function Column({ id, title, links }: { id: string; title: string; links: readonly NavLink[] }) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className={headingClass}>
        {title}
      </h2>
      <ul className="mt-3 space-y-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function Footer() {
  const collections = await getStockedCollections();
  const shopLinks: NavLink[] = [
    { href: "/shop", label: "Shop all" },
    ...collections.map((c) => ({ href: `/collections/${c.slug}`, label: c.name })),
  ];

  return (
    <footer className="mt-auto bg-inverse text-on-inverse">
      <Container className="grid grid-cols-2 gap-x-6 gap-y-10 pb-10 pt-12 md:grid-cols-4 md:pb-12 md:pt-16">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" aria-label="Forgeline home" className="inline-block text-base">
            <Wordmark tone="light" />
          </Link>
          <p className="mt-4 max-w-xs text-sm text-on-inverse-muted">
            Everyday essentials with free tracked shipping to the United States and Australia.
          </p>
          {site.contactEmail && (
            <p className="mt-4 text-sm">
              <a
                href={`mailto:${site.contactEmail}`}
                className="font-semibold text-on-inverse underline underline-offset-4 hover:text-white"
              >
                {site.contactEmail}
              </a>
            </p>
          )}
          {site.social && site.social.length > 0 && (
            <ul className="mt-3 flex gap-4 text-sm">
              {site.social.map((profile) => (
                <li key={profile.href}>
                  <a
                    href={profile.href}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="text-on-inverse-muted underline underline-offset-4 hover:text-white"
                  >
                    {profile.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Column id="footer-shop" title="Shop" links={shopLinks} />
        <Column id="footer-help" title="Help" links={helpLinks} />
        <Column id="footer-company" title="Company" links={companyLinks} />
      </Container>

      <Container className="flex flex-col gap-3 border-t border-line-inverse py-6 text-xs text-on-inverse-muted md:flex-row md:items-center md:justify-between">
        <p className="flex items-center gap-2">
          <LockIcon className="size-4 text-on-inverse" />
          Secure checkout with PayPal — pay with PayPal or card
        </p>
        <p>
          © {copyrightYear ? `${copyrightYear} ` : ""}
          {site.name}. All rights reserved. Prices in USD.
        </p>
      </Container>
    </footer>
  );
}
