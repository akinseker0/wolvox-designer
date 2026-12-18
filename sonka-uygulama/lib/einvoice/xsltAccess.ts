import "server-only";
import { can, type CurrentUser } from "../auth";
import { isPhoneRequest } from "../phone";

/** [MÜŞTERİ 2026-12-18] XSLT kodu ayrı yetkiye bağlı (yönetici kişiye verir) ve telefondan açılmaz.
 *  Kod ekranı, kaydetme, tasarım işlemleri ve XSLT indirme bu denetimden geçer. Önizleme motoru ve örnek fatura kod içermez. */
export const XSLT_PERM = "invoice.xslt";
export type XsltAccess = "ok" | "yetki" | "telefon";

export async function xsltAccess(u: CurrentUser | null): Promise<XsltAccess> {
  if (!can(u, "settings.general") || !can(u, XSLT_PERM)) return "yetki";
  if (await isPhoneRequest()) return "telefon";
  return "ok";
}

export const XSLT_PHONE_MSG = "XSLT kodu ve fatura tasarımları telefondan açılmaz ve değiştirilemez; bilgisayardan açın.";
export const XSLT_PERM_MSG = "XSLT kodunu görme ve değiştirme yetkiniz yok. Yönetici, Personel > Yetkiler'den verebilir.";
