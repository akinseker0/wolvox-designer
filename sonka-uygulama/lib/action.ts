import "server-only";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { safeLocalPath } from "./safePath";
import { takeNegative } from "./negStock";

/** Formun gönderildiği sayfanın yolu (hata/ok parametreleri temizlenmiş). */
export async function backPath(fallback = "/"): Promise<string> {
  const h = await headers();
  const ref = h.get("referer");
  if (!ref) return fallback;
  try {
    const u = new URL(ref);
    u.searchParams.delete("hata");
    u.searchParams.delete("ok");
    return safeLocalPath(u.pathname + (u.search ? u.search : ""), fallback);
  } catch {
    return fallback;
  }
}

function withParam(path: string, k: string, v: string) {
  const hi = path.indexOf("#");
  const hash = hi >= 0 ? path.slice(hi) : "";
  const [p, q = ""] = (hi >= 0 ? path.slice(0, hi) : path).split("?");
  const sp = new URLSearchParams(q);
  sp.delete("hata"); sp.delete("ok"); sp.delete("uyari");
  sp.set(k, v);
  return `${p}?${sp.toString()}${hash}`;
}

/** Hata mesajıyla geldiği sayfaya döner. */
export async function fail(msg: string, path?: string): Promise<never> {
  await takeNegative(); // işlem geri alındı; eksi stok uyarısı geçersiz
  redirect(withParam(path ?? (await backPath()), "hata", msg));
}

const DRAFT = "sonka_taslak";

/** Hata mesajıyla döner ve formda yazılanları kısa ömürlü bir çerezde saklar; sayfa formDraft() ile geri doldurur. */
export async function failKeep(msg: string, fd: FormData, path?: string): Promise<never> {
  const vals: Record<string, string> = {};
  for (const [k, v] of fd.entries()) {
    if (typeof v !== "string" || k.startsWith("$ACTION") || k in vals) continue;
    vals[k] = v.slice(0, 1000);
  }
  let enc = encodeURIComponent(JSON.stringify(vals));
  // Çerez sınırı (~4 KB): sığmazsa uzun alanlardan başlayarak bırak
  const keys = Object.keys(vals).sort((a, b) => vals[b].length - vals[a].length);
  while (enc.length > 3500 && keys.length) { delete vals[keys.shift()!]; enc = encodeURIComponent(JSON.stringify(vals)); }
  (await cookies()).set(DRAFT, enc, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 120 });
  return fail(msg, path);
}

/** failKeep ile saklanan form değerleri (yalnız ?hata ile dönülen sayfada kullanın). */
export async function formDraft(): Promise<Record<string, string> | undefined> {
  const raw = (await cookies()).get(DRAFT)?.value;
  if (!raw) return undefined;
  try { const v = JSON.parse(decodeURIComponent(raw)); return v && typeof v === "object" ? v : undefined; } catch { return undefined; }
}

/** Başarı: sayfayı tazeler, isteğe bağlı mesajla yönlendirir. */
export async function done(msg?: string, path?: string): Promise<never> {
  const target = safeLocalPath(path ?? (await backPath()), "/");
  revalidatePath("/", "layout");
  // eksi stok uyarısı (lib/negStock.ts) başarı mesajının altında ayrı gösterilir
  const warn = await takeNegative();
  let to = msg ? withParam(target, "ok", msg) : target;
  if (warn) { const hi = to.indexOf("#"); const base = hi >= 0 ? to.slice(0, hi) : to; to = `${base}${base.includes("?") ? "&" : "?"}uyari=${encodeURIComponent(`Stok eksiye düştü: ${warn}`.slice(0, 600))}${hi >= 0 ? to.slice(hi) : ""}`; }
  redirect(to);
}

/** Beklenen kullanıcı hatası: mesajı ekranda gösterilir. */
export class UserError extends Error {}

/** İşlem içinde atılan UserError'u ?hata= mesajına çevirir; diğer hatalarda genel mesaj verir. */
export async function attempt<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof UserError) return fail(e.message);
    // redirect/notFound gibi Next.js kontrol hatalarını olduğu gibi geçir
    if (e && typeof e === "object" && "digest" in e && typeof (e as { digest?: unknown }).digest === "string" && /^NEXT_/.test((e as { digest: string }).digest)) throw e;
    console.error(e);
    return fail("İşlem yapılamadı. Bilgileri kontrol edip tekrar deneyin.");
  }
}
