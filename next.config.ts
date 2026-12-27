import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The landing lived here before the redesign
    return [{ source: "/grimoire", destination: "/", permanent: true }];
  },
};

export default nextConfig;
