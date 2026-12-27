import type { NextConfig } from "next";

// cacheComponents is left off on purpose: it does not allow the
// `export const revalidate` / `dynamic` route config used for ISR and SSR here.
const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
