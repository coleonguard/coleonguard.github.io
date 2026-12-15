import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/motion/index.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
  reactStrictMode: true,
};

export default nextConfig;
