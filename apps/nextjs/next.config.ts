import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: {
    position: "bottom-right",
  },
  transpilePackages: ["@workspace/auth", "@workspace/ui"],
  skipTrailingSlashRedirect: true,
  rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
    ];
  },
};

export default config;
