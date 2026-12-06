import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  // CV uploads go through a server action; Vercel caps request bodies at 4.5MB
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
};

export default nextConfig;
