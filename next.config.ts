import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  agentRules: false, //disable creating AGENTS.md file (for AI coding guide)
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
