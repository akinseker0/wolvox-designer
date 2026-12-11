import path from "node:path";
import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";

// Güvenlik başlıkları. Dış kaynaklar yalnız gerekenler: PayTR ödeme çerçevesi ve betiği, OpenStreetMap harita karoları.
// HSTS middleware'da yalnız HTTPS isteklerine eklenir (SSL kurulmadan önce site kilitlenmesin).
// form-action: "Kartla öde" sunucuda iyzico / Ödeal ödeme sayfasına yönlendirir; tarayıcı bu yönlendirmeye de izin ister.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.paytr.com${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.tile.openstreetmap.org",
  "font-src 'self' data:",
  `connect-src 'self'${dev ? " ws: wss:" : ""}`,
  "frame-src https://www.paytr.com",
  "frame-ancestors 'none'",
  "form-action 'self' https://www.paytr.com https://*.iyzipay.com https://*.iyzico.com https://*.odeal.com",
  "base-uri 'self'",
  "object-src 'none'",
  "worker-src 'self'",
  "manifest-src 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "geolocation=(self), camera=(self), microphone=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // cPanel (Passenger) için: `npm run paket` SONKA_PAKET=1 ile standalone derler ve yüklenecek klasörü hazırlar (README → cPanel).
  ...(process.env.SONKA_PAKET === "1" ? { output: "standalone" as const } : {}),
  outputFileTracingRoot: path.join(__dirname),
  experimental: { serverActions: { bodySizeLimit: "8mb" } }, // iş emri fotoğrafları
  // pdfkit kendi yazı tipi dosyalarını diskten okur; paketlenmeden node_modules'tan yüklenmeli.
  serverExternalPackages: ["pdfkit", "web-push"],
  outputFileTracingIncludes: { "/**": ["./lib/fonts/**", "./data/adres/**"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};
export default nextConfig;
