import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  images: {
    // Concept demo: official photography is loaded from soderbloom.com pending written approval.
    remotePatterns: [{ protocol: "https", hostname: "www.soderbloom.com", pathname: "/images/**" }],
    formats: ["image/avif", "image/webp"],
  },
  transpilePackages: ["three"],
  poweredByHeader: false,
};

export default config;
