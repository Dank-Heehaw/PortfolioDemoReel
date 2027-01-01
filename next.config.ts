import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  async redirects() {
    return [
      {
        source: "/pages/workIndex",
        destination: "/pages/projects",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
