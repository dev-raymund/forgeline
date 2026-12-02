import type { Metadata, Viewport } from "next";
import { Geist_Mono, Urbanist } from "next/font/google";
import { robotsDirectives } from "@/lib/seo";
import { site } from "@/lib/site";
import "./globals.css";

// Variable font: all weights (300 light headlines to 700) from one file.
const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  display: "swap",
});

// Used only for small technical labels, so it is not preloaded.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  // Global indexing switch (lib/seo.ts): "noindex, nofollow" unless enabled.
  robots: robotsDirectives(),
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: site.locale,
    url: "/",
    title: `${site.name} | ${site.tagline}`,
    description: site.description,
  },
  // No twitter title/description here: child pages would inherit them.
  // X falls back to each page's og:title, og:description and og:image.
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  // Google Search Console ownership (public by design; keep it to stay verified).
  verification: { google: "abNpACfjY-MmGFJGb83Gc3AiDgn9-MekZk7OzQPNxik" },
  // Pinterest website claim (public by design; keep it to stay claimed).
  other: { "p:domain_verify": "e5de2d46fa03880edf42bfa4e313c39a" },
};

export const viewport: Viewport = {
  themeColor: "#d2d5dc",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${urbanist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
