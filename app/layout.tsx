import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { robotsDirectives } from "@/lib/seo";
import { site } from "@/lib/site";
import "./globals.css";

// Body and UI text. Variable font: every weight from one file.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Headings (600–800, tight tracking). Variable font.
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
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
  themeColor: "#fafaf8",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
