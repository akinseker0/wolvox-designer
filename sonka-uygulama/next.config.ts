import path from "node:path";
import type { NextConfig } from "next";
import { ENGINE_CSP } from "./lib/einvoice/xsltEngine";
import { RENDERED_CSP } from "./lib/renderedCsp";

const dev = process.env.NODE_ENV !== "production";

// Güvenlik başlıkları. Dış kaynaklar yalnız gerekenler: PayTR ödeme çerçevesi ve betiği, OpenStreetMap harita karoları,
// Google adres önerisi (Maps JavaScript + Places; yalnız Google Haritalar entegrasyonu açıkken yüklenir).
// HSTS middleware'da yalnız HTTPS isteklerine eklenir (SSL kurulmadan önce site kilitlenmesin).
// form-action: "Kartla öde" sunucuda iyzico / Ödeal ödeme sayfasına yönlendirir; tarayıcı bu yönlendirmeye de izin ister.
const cspParts = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.paytr.com https://maps.googleapis.com${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://maps.gstatic.com https://*.googleapis.com",
  "font-src 'self' data:",
  `connect-src 'self' https://maps.googleapis.com https://places.googleapis.com${dev ? " ws: wss:" : ""}`,
  "frame-src 'self' https://www.paytr.com",
  "frame-ancestors 'none'",
  "form-action 'self' https://www.paytr.com https://*.iyzipay.com https://*.iyzico.com https://*.odeal.com",
  "base-uri 'self'",
  "object-src 'none'",
  "worker-src 'self'",
  "manifest-src 'self'",
];
const csp = cspParts.join("; ");
// Teklif PDF'i kendi sayfasındaki önizleme çerçevesinde açılır: yalnız aynı siteden çerçevelenebilir
const cspSameOrigin = cspParts.map((x) => (x.startsWith("frame-ancestors") ? "frame-ancestors 'self'" : x)).join("; ");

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
  experimental: { serverActions: { bodySizeLimit: "40mb" } }, // iş emri fotoğrafları: tek dosya en çok 8 MB (lib/upload.ts); fotoğraflar tarayıcıda küçülür, küçülemeyen birkaç büyük fotoğraf da sığsın
  // pdfkit kendi yazı tipi dosyalarını diskten okur; paketlenmeden node_modules'tan yüklenmeli.
  serverExternalPackages: ["pdfkit", "web-push", "puppeteer"],
  outputFileTracingIncludes: { "/**": ["./lib/fonts/**", "./data/adres/**"], "/ayarlar/fatura-tasarimi/motor-js": ["./node_modules/xslt-polyfill/xslt-polyfill.min.js"], "/servis-formu/[id]/belge": ["./node_modules/xslt-polyfill/dist/xslt-wasm.js"], "/belge/[token]/tasarim": ["./node_modules/xslt-polyfill/dist/xslt-wasm.js"] },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // sonra gelen aynı başlığı ezer
      { source: "/teklif-pdf/:path*", headers: [{ key: "Content-Security-Policy", value: cspSameOrigin }, { key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      // Önizleme yalnızca PDF döndürür; tarayıcının PDF görüntüleyicisi object-src 'none' ile takılmasın diye
      // bu yanıtta yalnızca çerçeve kuralı kalır (HTML sayfası değil, betik çalıştırmaz).
      { source: "/ayarlar/fatura-tasarimi/onizleme", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors 'self'" }, { key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      // XSLT önizleme motoru: dış bağlantı yok, WebAssembly (xslt-polyfill) için 'wasm-unsafe-eval' (lib/einvoice/xsltEngine.ts)
      { source: "/ayarlar/fatura-tasarimi/motor", headers: [{ key: "Content-Security-Policy", value: ENGINE_CSP }, { key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      // [2026-12-21] Sunucuda XSLT tasarımıyla çizilmiş servis formu: korumalı alan (lib/xsltServer.ts), yalnız aynı siteden çerçevelenir
      { source: "/servis-formu/:id/belge", headers: [{ key: "Content-Security-Policy", value: RENDERED_CSP }, { key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      { source: "/belge/:token/tasarim", headers: [{ key: "Content-Security-Policy", value: RENDERED_CSP }] },
    ];
  },
};
export default nextConfig;
