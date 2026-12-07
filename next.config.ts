import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // cacheComponents is left off: OpenNext for Cloudflare doesn't fully support it yet.
  experimental: {
    serverActions: {
      // Photos are capped at 15 MB in the action; leave room for the other fields.
      bodySizeLimit: "16mb",
    },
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

// Gives `next dev` access to the D1 and R2 bindings from wrangler.jsonc.
initOpenNextCloudflareForDev();
