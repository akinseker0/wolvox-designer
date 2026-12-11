import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

/** Formun gönderildiği sayfanın yolu (hata/ok parametreleri temizlenmiş). */
export async function backPath(fallback = "/"): Promise<string> {
  const h = await headers();
  const ref = h.get("referer");
  if (!ref) return fallback;
  try {
    const u = new URL(ref);
    u.searchParams.delete("hata");
    u.searchParams.delete("ok");
    return u.pathname + (u.search ? u.search : "");
  } catch {
    return fallback;
  }
}

function withParam(path: string, k: string, v: string) {
  const [p, q = ""] = path.split("?");
  const sp = new URLSearchParams(q);
  sp.delete("hata"); sp.delete("ok");
  sp.set(k, v);
  return `${p}?${sp.toString()}`;
}

/** Hata mesajıyla geldiği sayfaya döner. */
export async function fail(msg: string, path?: string): Promise<never> {
  redirect(withParam(path ?? (await backPath()), "hata", msg));
}

/** Başarı: sayfayı tazeler, isteğe bağlı mesajla yönlendirir. */
export async function done(msg?: string, path?: string): Promise<never> {
  const target = path ?? (await backPath());
  revalidatePath("/", "layout");
  redirect(msg ? withParam(target, "ok", msg) : target);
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
