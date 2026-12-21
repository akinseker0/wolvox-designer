import "server-only";
import { checkXslt } from "./xsltCheck";
import { companyInfo } from "../quoteData";
import { invoiceBankLines, invoiceLookFull } from "../bank";
import { logoBuffer } from "../pdf";
import { getSetting } from "../settings";
import type { InvoiceLookFull } from "../invoiceDesign";
import { buildXslt } from "./xslt";
import { randomBytes } from "node:crypto";
import { db } from "../db";
import type { Prisma } from "@prisma/client";

/** [MÜŞTERİ 2026-12-18] Kod ekranında birden fazla tasarım (XSLT şablonu) kaydedilir; biri "etkin" olur ve faturada o kullanılır.
 *  Hiçbiri etkin değilse tasarım ayarlarından üretilen varsayılan şablon kullanılır. Varsayılan her zaman vardır, silinemez.
 *  Saklama (Setting tablosu): invoice.xsltDesigns = [{id, name, updatedAt}] liste, invoice.xsltDesign.<id> = şablon metni,
 *  invoice.xsltActive = etkin tasarımın id'si (yoksa null). Eski tek şablon (invoice.xsltCustom) ilk açılışta tasarıma taşınır. */
export const XSLT_CUSTOM_KEY = "invoice.xsltCustom";
export const XSLT_DESIGNS_KEY = "invoice.xsltDesigns";
export const XSLT_ACTIVE_KEY = "invoice.xsltActive";
export const XSLT_DESIGN_MAX = 20;
export const xsltDesignKey = (id: string) => `invoice.xsltDesign.${id}`;
/** updatedBy: son kaydedenin adı (eski kayıtlarda yok). */
export type XsltDesign = { id: string; name: string; updatedAt: string; updatedBy?: string };

const validId = (id: unknown): id is string => typeof id === "string" && /^[a-f0-9]{12}$/.test(id);
export const newDesignId = () => randomBytes(6).toString("hex");

function asList(v: unknown): XsltDesign[] {
  if (!Array.isArray(v)) return [];
  return v.filter((d): d is XsltDesign => !!d && typeof d === "object" && validId((d as XsltDesign).id) && typeof (d as XsltDesign).name === "string");
}

/** Kayıtlı tasarımlar (eski tek şablon varsa önce tasarıma taşınır). */
export async function listDesigns(): Promise<{ designs: XsltDesign[]; activeId: string | null }> {
  const rows = await db.setting.findMany({ where: { key: { in: [XSLT_DESIGNS_KEY, XSLT_ACTIVE_KEY, XSLT_CUSTOM_KEY] } } });
  const get = (k: string) => rows.find((r) => r.key === k)?.value;
  let designs = asList(get(XSLT_DESIGNS_KEY));
  let activeId = typeof get(XSLT_ACTIVE_KEY) === "string" ? (get(XSLT_ACTIVE_KEY) as string) : null;
  const legacy = get(XSLT_CUSTOM_KEY);
  if (typeof legacy === "string" && legacy.trim() && designs.length < XSLT_DESIGN_MAX) {
    const d: XsltDesign = { id: newDesignId(), name: "Kayıtlı tasarım", updatedAt: new Date().toISOString() };
    designs = [...designs, d];
    // Eski şablon faturada kullanılıyordu: etkin tasarım olarak devam eder
    activeId = d.id;
    await db.$transaction([
      db.setting.upsert({ where: { key: xsltDesignKey(d.id) }, update: { value: legacy }, create: { key: xsltDesignKey(d.id), value: legacy } }),
      db.setting.upsert({ where: { key: XSLT_DESIGNS_KEY }, update: { value: designs }, create: { key: XSLT_DESIGNS_KEY, value: designs } }),
      db.setting.upsert({ where: { key: XSLT_ACTIVE_KEY }, update: { value: d.id }, create: { key: XSLT_ACTIVE_KEY, value: d.id } }),
      db.setting.deleteMany({ where: { key: XSLT_CUSTOM_KEY } }),
    ]);
  }
  if (activeId && !designs.some((d) => d.id === activeId)) activeId = null;
  return { designs, activeId };
}

/** [MADDE 4 2026-12-21] Tasarım listesini değiştiren işlemler sırayla çalışır: liste satırı kilitlenir, liste kilidin içinde
 *  yeniden okunur. Önceden iki kişi aynı anda kaydedince ikisi de eski listeyi okuyup üzerine yazıyor, birinin tasarımı listeden
 *  düşüyordu (ya da silinen tasarım geri geliyordu). */
export async function withDesignList<T>(fn: (tx: Prisma.TransactionClient, designs: XsltDesign[], activeId: string | null) => Promise<T>): Promise<T> {
  await listDesigns(); // eski tek şablon varsa önce taşınır
  return db.$transaction(async (tx) => {
    await tx.setting.upsert({ where: { key: XSLT_DESIGNS_KEY }, update: {}, create: { key: XSLT_DESIGNS_KEY, value: [] } });
    await tx.$queryRaw`SELECT key FROM "Setting" WHERE key = ${XSLT_DESIGNS_KEY} FOR UPDATE`;
    const rows = await tx.setting.findMany({ where: { key: { in: [XSLT_DESIGNS_KEY, XSLT_ACTIVE_KEY] } } });
    const get = (k: string) => rows.find((r) => r.key === k)?.value;
    const designs = asList(get(XSLT_DESIGNS_KEY));
    const a = get(XSLT_ACTIVE_KEY);
    const activeId = typeof a === "string" && designs.some((d) => d.id === a) ? a : null;
    return fn(tx, designs, activeId);
  }, { timeout: 15000 });
}

/** Kilit içinde ayar yazar. */
export async function txSet(tx: Prisma.TransactionClient, key: string, value: unknown) {
  await tx.setting.upsert({ where: { key }, update: { value: value as never }, create: { key, value: value as never } });
}

/** Bir tasarımın şablon metni. */
export async function designText(id: string): Promise<string | null> {
  if (!validId(id)) return null;
  const v = await getSetting<unknown>(xsltDesignKey(id), null);
  return typeof v === "string" && v.trim() ? v : null;
}

/** Faturada kullanılan kayıtlı şablon: etkin tasarım (yoksa null, yani varsayılan üretilir). */
export async function customXslt(): Promise<string | null> {
  const rows = await db.setting.findMany({ where: { key: { in: [XSLT_DESIGNS_KEY, XSLT_ACTIVE_KEY, XSLT_CUSTOM_KEY] } } });
  const get = (k: string) => rows.find((r) => r.key === k)?.value;
  const legacy = get(XSLT_CUSTOM_KEY);
  // Henüz taşınmamış eski tek şablon
  if (typeof legacy === "string" && legacy.trim()) return legacy;
  const activeId = get(XSLT_ACTIVE_KEY);
  if (!validId(activeId) || !asList(get(XSLT_DESIGNS_KEY)).some((d) => d.id === activeId)) return null;
  return designText(activeId);
}

/** Fatura XSLT'si: kod ekranında kaydedilmiş şablon varsa o; yoksa (ya da varsayilan istenirse) kayıtlı / verilen tasarımdan üretilen.
 *  Üretilen şablonda firma logosu png / jpg ise gömülür. */
export async function designXslt(given?: InvoiceLookFull, opts: { varsayilan?: boolean } = {}): Promise<string> {
  if (!opts.varsayilan) {
    const c = await customXslt();
    // [DENETİM 2026-12-18] Denetim sıkılaştı: eski sürümde kaydedilmiş ama artık geçmeyen bir tasarım faturaya gömülmez,
    // indirilmez; yerine hazır şablon kullanılır (tasarım kod ekranında hatasıyla açılır, düzeltilip kaydedilebilir).
    if (c && !checkXslt(c).errors.length) return c;
  }
  const look = given ?? (await invoiceLookFull());
  const co = await companyInfo();
  const buf = look.logo !== "yok" ? await logoBuffer(co.logo) : null;
  const mime = co.logo && /\.png$/i.test(co.logo) ? "image/png" : "image/jpeg";
  // 300 KB'tan büyük logo XSLT'yi ve faturayı şişirir; gömülmez
  const logo = buf && buf.length <= 300_000 ? `data:${mime};base64,${buf.toString("base64")}` : null;
  const banks = look.fields.banka ? await invoiceBankLines(look.bankIds) : [];
  return buildXslt(look, { logo, banks });
}
