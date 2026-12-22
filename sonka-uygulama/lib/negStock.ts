// [2026-12-22] Eksi stok uyarısı ve isteğe bağlı engeli (Wolvox: "stok eksiye düşerse uyar" / "eksiye düşüyorsa işleme izin verme").
// Uyarı: hareket depoyu eksiye düşürünce kısa ömürlü bir çereze yazılır; done() onu ?uyari= olarak sayfaya taşır, Flash gösterir.
// Engel: Ayarlar > Genel > Stok'ta açılırsa satış, fatura, irsaliye, elle çıkış ve transfer eksiye düşürecekse durur.
// İş emri (teknisyenin kullandığı malzeme) engellenmez; sahada iş durmasın diye yalnız uyarır (eksi stok ekranından giderilir).
import "server-only";
import { getSetting, setSetting } from "./settings";

export const NEG_BLOCK_KEY = "stok.eksiEngelle";
export const NEG_COOKIE = "sonka_eksi";

export async function negBlocked(): Promise<boolean> {
  return (await getSetting<boolean>(NEG_BLOCK_KEY, false)) === true;
}
export async function setNegBlocked(v: boolean) {
  await setSetting(NEG_BLOCK_KEY, v);
}

/** Uyarı metnini istek boyunca biriktirir (en çok 5 satır). İstek dışında (betik, zamanlayıcı) sessizce geçer. */
export async function noteNegative(text: string) {
  try {
    const { cookies } = await import("next/headers");
    const c = await cookies();
    const prev = c.get(NEG_COOKIE)?.value;
    const items = [...new Set([...(prev ? decodeURIComponent(prev).split("\n") : []), text])].filter(Boolean).slice(0, 5);
    c.set(NEG_COOKIE, encodeURIComponent(items.join("\n")), { path: "/", sameSite: "lax", httpOnly: true, maxAge: 120 });
  } catch { /* istek bağlamı yok */ }
}

/** done() ve fail() çağırır: biriken uyarıyı alır ve çerezi siler. */
export async function takeNegative(): Promise<string | null> {
  try {
    const { cookies } = await import("next/headers");
    const c = await cookies();
    const v = c.get(NEG_COOKIE)?.value;
    if (!v) return null;
    c.delete(NEG_COOKIE);
    return decodeURIComponent(v).split("\n").filter(Boolean).join(" · ") || null;
  } catch { return null; }
}
