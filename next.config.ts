import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Test from a phone on the local network: npm run dev -- -H 0.0.0.0
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
  turbopack: {
    // A package-lock.json in a parent folder would otherwise be taken as the root.
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
