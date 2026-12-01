import type { ReactNode } from "react";
import { LockIcon, ShieldIcon, TruckIcon } from "@/components/ui/icons";
import { DAMAGE_CLAIM_DAYS } from "@/lib/policy";
import { Footer } from "./footer";
import { Header } from "./header";
import { Motion } from "./motion";

/**
 * Shared page frame: skip link, trust bar, header, main region, footer.
 * Used by the storefront layout and by the root not-found page, which renders
 * outside route groups.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-foreground px-4 py-2 text-sm text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <div className="bg-inverse px-gutter py-2 text-[0.8125rem] font-medium text-on-inverse-muted">
        <ul className="mx-auto flex max-w-content items-center justify-center gap-x-6 gap-y-1">
          <li className="flex items-center gap-2">
            <TruckIcon className="size-4 text-on-inverse" />
            Shipping included to the US and Australia
          </li>
          <li className="hidden items-center gap-2 md:flex">
            <ShieldIcon className="size-4 text-on-inverse" />
            {DAMAGE_CLAIM_DAYS}-day cover for damaged or wrong items
          </li>
          <li className="hidden items-center gap-2 lg:flex">
            <LockIcon className="size-4 text-on-inverse" />
            Secure checkout with PayPal
          </li>
        </ul>
      </div>
      <Header />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <Footer />
      <Motion />
    </>
  );
}
