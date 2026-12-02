"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Light site-wide motion: blocks marked `data-reveal` fade up once when they
 * enter the viewport. Skipped entirely when the visitor asks for reduced
 * motion; tweens start after hydration and are reverted on route change, so
 * the server HTML stays fully visible without JavaScript.
 */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((block) => {
        gsap.from(block, {
          y: 16,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: { trigger: block, start: "top 92%", once: true },
        });
      });
    });

    return () => ctx.revert();
  }, [pathname]);

  return null;
}
