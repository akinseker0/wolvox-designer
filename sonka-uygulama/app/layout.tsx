import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Teknik Servis",
  description: "Teknik servis yönetimi (Sonka kopyası)",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#17202e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
