import "./globals.css";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Teknik Servis",
  description: "Teknik servis yönetimi (Sonka kopyası)",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#3c8dbc" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={GeistSans.variable}>
      <body>{children}</body>
    </html>
  );
}
