import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { serverActions: { bodySizeLimit: "8mb" } }, // iş emri fotoğrafları
};
export default nextConfig;
