import type { NextConfig } from "next";

// Static export for GitHub Pages (served under /popcornpens-demo/). The dev-only `/cdn/:path*` rewrite to an
// image-variant route is replaced by build-time URL fixing (src/lib/static.ts).
const basePath = "/popcornpens-demo";

const nextConfig: NextConfig = {
  devIndicators: false,
  output: "export",
  basePath,
  assetPrefix: basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
