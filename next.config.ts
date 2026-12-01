import type { NextConfig } from "next";
import { isIndexingEnabled } from "./lib/seo";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: false,

  env: {
    // Resolved once per build and inlined, so rendering never reads the clock
    // and pages stay fully static (used for the footer copyright year).
    FORGELINE_BUILD_YEAR: String(new Date().getUTCFullYear()),
  },
  // One public address for search engines: www redirects to the bare domain.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.forgeline.live" }],
        destination: "https://forgeline.live/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    // The owner's private pages are never indexed.
    const admin = {
      source: "/admin/:path*",
      headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    };
    if (isIndexingEnabled()) return [admin];
    // Global backstop while indexing is disabled: an HTTP header that page
    // metadata cannot override. See lib/seo.ts.
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      admin,
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
