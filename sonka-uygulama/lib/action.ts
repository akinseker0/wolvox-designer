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

// [2026-12-29] Aynı işlem yeniden yapılınca adres (?ok= / ?hata=) aynı kalır; ekrandaki mesaj kutusu bunu yeni mesaj
// saymazdı. Her mesajlı dönüşte bu çereze yeni bir damga yazılır; components/client.tsx Flash damga değişince yeniden gösterir.
export const FLASH_STAMP = "sonka_mesaj";
async function stampFlash() {
  (await cookies()).set(FLASH_STAMP, Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { sameSite: "lax", path: "/", maxAge: 300 });
}

/** Hata mesajıyla geldiği sayfaya döner. */
export async function fail(msg: string, path?: string): Promise<never> {
  await takeNegative(false); // işlem geri alındı; eksi stok / kasa uyarısı geçersiz
  const back = await backPath();
  const target = path ?? back;
  // [2026-12-29] KeepForm'dan gelen gönderim: adres değişirse sayfa baştan kurulur ve yazılanlar silinir.
  // Aynı sayfaya dönülüyorsa hata çerezle verilir, adres aynı kalır; form hatayı kendisi gösterir.
  const jar = await cookies();
  // yalnız KeepForm'un o anda gönderdiği sunucu işleminde (çerezdeki kimlik = çağrılan işlem); başka form ya da API çağrısı eskisi gibi yönlenir
  const act = (await headers()).get("next-action");
  if (act && jar.get(KEEP)?.value === act && samePath(target, back)) {
    // yönlendirme (aynı adrese bile) sayfayı baştan kurar; bu yüzden yönlendirmeden biter, mesaj çerezle gider
    jar.delete(KEEP);
    jar.set(KEEP_ERR, msg.slice(0, 500), { sameSite: "lax", path: "/", maxAge: 30 });
    const e = new Error("Sonka: formda gösterilen kullanıcı hatası") as Error & { digest: string };
    e.digest = "NEXT_SONKA_KEEP"; // attempt() ve benzeri yakalayıcılar yönlendirme gibi olduğu gibi geçirir
    throw e;
  }
  await stampFlash();
  redirect(withParam(target, "hata", msg));
}

/** KeepForm gönderirken koyduğu işaret ve sunucunun döndürdüğü hata (components/keep-form.tsx). */
const KEEP = "sonka_keep", KEEP_ERR = "sonka_keep_hata";
function samePath(a: string, b: string) {
  const strip = (x: string) => { const [p, q = ""] = x.split("#")[0].split("?"); const sp = new URLSearchParams(q); sp.delete("hata"); sp.delete("ok"); sp.delete("uyari"); sp.sort(); return `${p}?${sp}`; };
  return strip(a) === strip(b);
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
  if (msg || warn) await stampFlash();
  if (warn) { const hi = to.indexOf("#"); const base = hi >= 0 ? to.slice(0, hi) : to; to = `${base}${base.includes("?") ? "&" : "?"}uyari=${encodeURIComponent(warn.slice(0, 600))}${hi >= 0 ? to.slice(hi) : ""}`; }
  redirect(to);
}

import { UserError } from "./userError";
export { UserError };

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
