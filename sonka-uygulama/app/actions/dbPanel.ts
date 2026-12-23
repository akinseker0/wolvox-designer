"use server";
// Veritabanı ve yedek sayfasındaki phpMyAdmin (ya da veritabanı hizmetinin web paneli) düğmesi. Yalnız süper yönetici.
import { done, fail } from "@/lib/action";
import { audit } from "@/lib/audit";
import { setSetting } from "@/lib/settings";
import { requireViewer } from "@/lib/viewerAuth";

const PAGE = "/ayarlar/veri-goruntuleyici";

export async function saveDbPanel(fd: FormData) {
  const me = await requireViewer();
  const url = String(fd.get("url") ?? "").trim();
  const label = String(fd.get("label") ?? "").trim().slice(0, 60);
  if (url) {
    let u: URL;
    try { u = new URL(url); } catch { return fail("Adres geçersiz", PAGE); }
    if (u.protocol !== "https:") return fail("Adres https:// ile başlamalı", PAGE);
    if (u.username || u.password) return fail("Adreste kullanıcı adı / şifre olmamalı", PAGE);
    if (url.length > 500) return fail("Adres çok uzun", PAGE);
  }
  await setSetting("db.panel", url ? { url, label } : null);
  await audit(me, "UPDATE", "Setting", { label: url ? `Veritabanı paneli bağlantısı: ${new URL(url).host}` : "Veritabanı paneli bağlantısı kaldırıldı" });
  return done(url ? "phpMyAdmin bağlantısı kaydedildi; Veritabanı ve yedek sayfasında görünür" : "Bağlantı kaldırıldı", PAGE);
}
