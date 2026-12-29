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

/** [2026-12-29] Kasa eksiye düştü uyarısı (kullanıcı: "Evet, hepsi uyarsın"): kasadan nakit çıkan her kayıt yapılır,
 *  kasa eksiye düştüyse yalnız uyarılır (teknisyenin merkeze teslimi ayrıca engelli kalır).
 *  lib/db.ts kasadan nakit çıkışını görünce kasayı işaretler; done() işlem bittikten (kayıt kesinleştikten) sonra bakiyeye bakar. */
export async function noteCashCheck(cashboxId: string) {
  await noteNegative(`${CASH_MARK}${cashboxId}`);
}
const CASH_MARK = "KASAID|";

/** done() ve fail() çağırır: biriken uyarıyı alır ve çerezi siler. Dönen metin hazır cümledir. */
export async function takeNegative(resolve = true): Promise<string | null> {
  try {
    const { cookies } = await import("next/headers");
    const c = await cookies();
    const v = c.get(NEG_COOKIE)?.value;
    if (!v) return null;
    c.delete(NEG_COOKIE);
    const items = decodeURIComponent(v).split("\n").filter(Boolean);
    const ids = items.filter((x) => x.startsWith(CASH_MARK)).map((x) => x.slice(CASH_MARK.length));
    const stock = items.filter((x) => !x.startsWith(CASH_MARK));
    const cash: string[] = [];
    if (ids.length && resolve) {
      const { db } = await import("./db");
      const { money } = await import("./format");
      for (const id of ids) {
        const r = await db.cashMovement.aggregate({ _sum: { amount: true }, where: { cashboxId: id, method: "CASH" } });
        const bal = Number(r._sum.amount ?? 0);
        if (bal > -0.009) continue;
        const box = await db.cashbox.findUnique({ where: { id }, select: { name: true } });
        cash.push(`${box?.name ?? "Kasa"} (${money(bal)})`);
      }
    }
    const parts = [stock.length ? `Stok eksiye düştü: ${stock.join(" · ")}` : "", cash.length ? `Kasa eksiye düştü: ${cash.join(" · ")}` : ""].filter(Boolean);
    return parts.join(" | ") || null;
  } catch { return null; }
}
