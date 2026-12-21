import "server-only";
import { headers } from "next/headers";

/** [MADDE 4 2026-12-21] Çerezin "yalnız https" (Secure) işareti. Canlıda (https) her zaman açıktır.
 *  Yalnız bilgisayardaki demo gibi http://localhost'tan açılınca kapatılır: Safari, http://localhost'ta Secure çerezi kabul etmiyor,
 *  giriş yapılsa da oturum düşüyordu (Chrome, Edge ve Firefox localhost'u güvenli sayar). Host başlığını değiştiren biri yalnız
 *  kendi tarayıcısındaki çerezi etkiler. */
export async function cookieSecure(): Promise<boolean> {
  if (process.env.NODE_ENV !== "production") return false;
  const h = await headers();
  const proto = (h.get("x-forwarded-proto") ?? "").split(",")[0].trim().toLowerCase();
  if (proto === "https") return true;
  const host = (h.get("host") ?? "").toLowerCase().replace(/:\d+$/, "");
  return !(host === "localhost" || host === "127.0.0.1" || host === "[::1]");
}
