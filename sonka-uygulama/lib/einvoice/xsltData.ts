import "server-only";
import { checkXslt } from "./xsltCheck";
import { companyInfo } from "../quoteData";
import { invoiceBankLines, invoiceLookFull } from "../bank";
import { logoBuffer } from "../pdf";
import { getSetting } from "../settings";
import type { InvoiceLookFull } from "../invoiceDesign";
import { buildXslt } from "./xslt";
import { buildDespatchXslt } from "./despatchXslt";
import { buildServiceXslt } from "../serviceDoc";
import { randomBytes } from "node:crypto";
import { db } from "../db";
import type { Prisma } from "@prisma/client";

/** [MÜŞTERİ 2026-12-18] Kod ekranında birden fazla tasarım (XSLT şablonu) kaydedilir; biri "etkin" olur ve faturada o kullanılır.
 *  Hiçbiri etkin değilse tasarım ayarlarından üretilen varsayılan şablon kullanılır. Varsayılan her zaman vardır, silinemez.
 *  Saklama (Setting tablosu): invoice.xsltDesigns = [{id, name, updatedAt}] liste, invoice.xsltDesign.<id> = şablon metni,
 *  invoice.xsltActive = etkin tasarımın id'si (yoksa null). Eski tek şablon (invoice.xsltCustom) ilk açılışta tasarıma taşınır. */
export const XSLT_CUSTOM_KEY = "invoice.xsltCustom";
export const XSLT_DESIGN_MAX = 20;
export { type XsltDoc, isXsltDoc, designsKey, activeKey, xsltDesignKey, XSLT_DESIGNS_KEY, XSLT_ACTIVE_KEY, DESPATCH_EMBED_KEY } from "./xsltKeys";
import { type XsltDoc, designsKey, activeKey, xsltDesignKey, DESPATCH_EMBED_KEY, XSLT_DESIGNS_KEY, XSLT_ACTIVE_KEY, fillLogo } from "./xsltKeys";
export { FIRMA_LOGO, fillLogo } from "./xsltKeys";
/** updatedBy: son kaydedenin adı (eski kayıtlarda yok). */
export type XsltDesign = { id: string; name: string; updatedAt: string; updatedBy?: string };

const validId = (id: unknown): id is string => typeof id === "string" && /^[a-f0-9]{12}$/.test(id);
export const newDesignId = () => randomBytes(6).toString("hex");

function asList(v: unknown): XsltDesign[] {
  if (!Array.isArray(v)) return [];
  return v.filter((d): d is XsltDesign => !!d && typeof d === "object" && validId((d as XsltDesign).id) && typeof (d as XsltDesign).name === "string");
}

/** Kayıtlı tasarımlar (eski tek şablon varsa önce tasarıma taşınır). */
export async function listDesigns(doc: XsltDoc = "fatura"): Promise<{ designs: XsltDesign[]; activeId: string | null }> {
  const rows = await db.setting.findMany({ where: { key: { in: [designsKey(doc), activeKey(doc), XSLT_CUSTOM_KEY] } } });
  const get = (k: string) => rows.find((r) => r.key === k)?.value;
  let designs = asList(get(designsKey(doc)));
  let activeId = typeof get(activeKey(doc)) === "string" ? (get(activeKey(doc)) as string) : null;
  const legacy = doc === "fatura" ? get(XSLT_CUSTOM_KEY) : null;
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
export async function withDesignList<T>(fn: (tx: Prisma.TransactionClient, designs: XsltDesign[], activeId: string | null) => Promise<T>, doc: XsltDoc = "fatura"): Promise<T> {
  await listDesigns(doc); // eski tek şablon varsa önce taşınır
  const dk = designsKey(doc), ak = activeKey(doc);
  return db.$transaction(async (tx) => {
    await tx.setting.upsert({ where: { key: dk }, update: {}, create: { key: dk, value: [] } });
    await tx.$queryRaw`SELECT \`key\` FROM \`Setting\` WHERE \`key\` = ${dk} FOR UPDATE`;
    const rows = await tx.setting.findMany({ where: { key: { in: [dk, ak] } } });
    const get = (k: string) => rows.find((r) => r.key === k)?.value;
    const designs = asList(get(dk));
    const a = get(ak);
    const activeId = typeof a === "string" && designs.some((d) => d.id === a) ? a : null;
    return fn(tx, designs, activeId);
  }, { timeout: 15000 });
}

/** Kilit içinde ayar yazar. */
export async function txSet(tx: Prisma.TransactionClient, key: string, value: unknown) {
  await tx.setting.upsert({ where: { key }, update: { value: value as never }, create: { key, value: value as never } });
}

/** Bir tasarımın şablon metni. */
export async function designText(id: string, doc: XsltDoc = "fatura"): Promise<string | null> {
  if (!validId(id)) return null;
  const v = await getSetting<unknown>(xsltDesignKey(id, doc), null);
  return typeof v === "string" && v.trim() ? v : null;
}

/** Faturada kullanılan kayıtlı şablon: etkin tasarım (yoksa null, yani varsayılan üretilir). */
export async function customXslt(doc: XsltDoc = "fatura"): Promise<string | null> {
  const rows = await db.setting.findMany({ where: { key: { in: [designsKey(doc), activeKey(doc), XSLT_CUSTOM_KEY] } } });
  const get = (k: string) => rows.find((r) => r.key === k)?.value;
  const legacy = doc === "fatura" ? get(XSLT_CUSTOM_KEY) : null;
  // Henüz taşınmamış eski tek şablon
  if (typeof legacy === "string" && legacy.trim()) return legacy;
  const activeId = get(activeKey(doc));
  if (!validId(activeId) || !asList(get(designsKey(doc))).some((d) => d.id === activeId)) return null;
  return designText(activeId, doc);
}

/** Fatura XSLT'si: kod ekranında kaydedilmiş şablon varsa o; yoksa (ya da varsayilan istenirse) kayıtlı / verilen tasarımdan üretilen.
 *  Üretilen şablonda firma logosu png / jpg ise gömülür. */
/** ham: firma logosu yer tutucusu doldurulmaz (kod ekranına giden metin). */
export async function designXslt(given?: InvoiceLookFull, opts: { varsayilan?: boolean; doc?: XsltDoc; ham?: boolean } = {}): Promise<string> {
  const doc = opts.doc ?? "fatura";
  if (!opts.varsayilan) {
    const c = await customXslt(doc);
    // [DENETİM 2026-12-18] Denetim sıkılaştı: eski sürümde kaydedilmiş ama artık geçmeyen bir tasarım faturaya gömülmez,
    // indirilmez; yerine hazır şablon kullanılır (tasarım kod ekranında hatasıyla açılır, düzeltilip kaydedilebilir).
    // [2026-12-21] "sonka:firma-logo" yer tutucusu güncel firma logosuyla doldurulur (gönderim, indirme, çizim)
    if (c && !checkXslt(c, doc).errors.length) return opts.ham ? c : fillLogo(c, await companyLogoData());
  }
  // [2026-12-21] e-Arşivin "hazır şablonu" faturada kullanılan tasarımdır (faturanın XSLT tasarımı ya da hazır fatura şablonu)
  if (doc === "earsiv") return designXslt(given, { doc: "fatura", ham: opts.ham });
  // [2026-12-21] Servis fişinin hazır şablonu sabit servis formunun görünümü; logo XML'den (Firma/Logo) gelir
  if (doc === "servis") return buildServiceXslt();
  const look = given ?? (await invoiceLookFull());
  const logo = look.logo !== "yok" ? await companyLogoData() : null;
  if (doc === "irsaliye") return buildDespatchXslt(look, { logo });
  const banks = look.fields.banka ? await invoiceBankLines(look.bankIds) : [];
  return buildXslt(look, { logo, banks });
}

/** Ayarlar > Genel'deki firma logosu (png / jpg) data: adresi olarak. 300 KB'tan büyük logo XSLT'yi ve belgeyi şişirir; gömülmez. */
export async function companyLogoData(): Promise<string | null> {
  const co = await companyInfo();
  const buf = await logoBuffer(co.logo);
  if (!buf || buf.length > 300_000) return null;
  return `data:${co.logo && /\.png$/i.test(co.logo) ? "image/png" : "image/jpeg"};base64,${buf.toString("base64")}`;
}

/** e-İrsaliyeye görüntüleme şablonu gömülsün mü. */
export async function despatchEmbed(): Promise<boolean> {
  return (await getSetting<unknown>(DESPATCH_EMBED_KEY, false)) === true;
}
