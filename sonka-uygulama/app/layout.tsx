import "./globals.css";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Teknik Servis",
  description: "Teknik servis yönetimi (Sonka kopyası)",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#00436B" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
