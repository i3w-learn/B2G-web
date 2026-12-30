import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Build the site as plain HTML, CSS and JS files in the `out` folder,
  // so it can be hosted anywhere without a server.
  output: "export",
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
