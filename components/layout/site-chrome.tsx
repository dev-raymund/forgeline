import type { ReactNode } from "react";
import { DAMAGE_CLAIM_DAYS } from "@/lib/policy";
import { Footer } from "./footer";
import { Header } from "./header";
import { Motion } from "./motion";

/**
 * Shared page frame: skip link, announcement bar, header, main region,
 * footer. Used by the storefront layout and by the root not-found page,
 * which renders outside route groups.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-foreground px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <p className="bg-inverse px-gutter py-2 text-center text-xs font-medium text-on-inverse sm:text-[0.8125rem]">
        Free tracked shipping to the US &amp; Australia
        <span className="hidden sm:inline">
          {" "}· {DAMAGE_CLAIM_DAYS}-day damage cover · Secure PayPal checkout
        </span>
      </p>
      <Header />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <Footer />
      <Motion />
    </>
  );
}
