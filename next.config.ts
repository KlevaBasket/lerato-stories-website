import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: "/lerato",  // uncomment before npm run build for deployment
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
