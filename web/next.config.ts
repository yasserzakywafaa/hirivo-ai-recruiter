import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import routes from "./src/lib/application/routes";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["next-intl"],
  },

  async redirects() {
    return [
      {
        source: `/:locale${routes.dashboard.root}`,
        destination: `/:locale${routes.dashboard.jobs.root}`,
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "storage.googleapis.com",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
