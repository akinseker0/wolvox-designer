import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { serverActions: { bodySizeLimit: "8mb" } }, // iş emri fotoğrafları
  // pdfkit kendi yazı tipi dosyalarını diskten okur; paketlenmeden node_modules'tan yüklenmeli.
  serverExternalPackages: ["pdfkit", "web-push"],
  outputFileTracingIncludes: { "/**": ["./lib/fonts/**"] },
};
export default nextConfig;
