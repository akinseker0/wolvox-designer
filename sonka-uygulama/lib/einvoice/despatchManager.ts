// e-İrsaliye bağlantısı: irsaliyeyi e-İrsaliye belgesine çevirir, entegratörü (BirFatura ya da EDM'nin ayrı e-İrsaliye servisi) kurar,
// gönderir, durumunu sorar, resmi XML / PDF kopyasını arşivler. Ayarlar e-Fatura / e-Arşiv bağlantısındadır (Kesim, entegratör, anahtarlar).
// Kesim (stok, sipariş) ile gönderim ayrıdır: gönderim hatası irsaliyeyi geri almaz; irsaliyede einvStatus HATA + einvError olur.
import "server-only";
import type { Prisma, Waybill } from "@prisma/client";
import { db } from "@/lib/db";
import { integration } from "@/lib/integrationCfg";
import { getSettings } from "@/lib/settings";
import { base, sendBytes, NetError } from "@/lib/net";
import { n } from "@/lib/format";
import { BirFaturaProvider } from "./birfatura";
import { EdmProvider, EDM_DESPATCH_LIVE, EDM_DESPATCH_TEST } from "./edm";
import { uniqueTestNo, isDuplicateNo } from "./testNo";
import { thisYear } from "@/lib/doc-counter";
import { splitAddress } from "./build";
import { companyParty, einvState, EINV_KEY, EINV_ARCHIVE } from "./manager";
import { GIB_DESPATCH_PK, despatchProblems, postalIn, type OutDespatch } from "./despatch";
import { designXslt, despatchEmbed } from "./xsltData";
import { EInvoiceError, safeMsg, type DespatchProvider, type Http, type Party, type ProviderKey } from "./types";
import { pickMailbox, MailboxChoiceError } from "./mailbox";
import { unitCodeOf } from "./unitCodes";

const s = (v: unknown) => (typeof v === "string" ? v.trim() : v == null ? "" : String(v));

export const DESPATCH_STATUS: Record<string, string> = { DENEME: "Deneme kaydı (resmi değil)", BEKLIYOR: "Gönderiliyor", GONDERILDI: "Entegratöre gönderildi", HATA: "Gönderilemedi", RED: "Reddedildi / başarısız" };

/** e-İrsaliye ayarı: e-Belge bağlantısı açık ve "e-İrsaliye kullan" (Wolvox SIRKET.EIRSALIYE_KULLAN) evet ise kullanılır. */
export async function despatchState() {
  const [st, row] = await Promise.all([einvState(), integration(EINV_KEY)]);
  const cfg = row?.cfg ?? {};
  const use = s(cfg.despatchUse) !== "HAYIR";
  return { ...st, enabled: st.active && use };
}
export type DespatchState = Awaited<ReturnType<typeof despatchState>>;

const http: Http = async (url, init) => {
  try { return await sendBytes(url, init); } catch (e) {
    if (e instanceof NetError) throw new EInvoiceError(e.message, true);
    throw e;
  }
};

/** Seçili entegratörün e-İrsaliye istemcisi. EDM'de e-İrsaliye ayrı servis ve ayrı gönderici etiketi (GB) ister. */
export async function despatchProvider(opts: { provider?: ProviderKey; testMode?: boolean } = {}): Promise<DespatchProvider> {
  const row = await integration(EINV_KEY);
  const cfg = row?.cfg ?? {};
  const key: ProviderKey = opts.provider ?? (s(cfg.provider) === "EDM" ? "EDM" : "BIRFATURA");
  const test = opts.testMode ?? row?.testMode !== false;
  const co = await getSettings(["companyTaxNumber"]);
  const companyVkn = s(co.companyTaxNumber).replace(/\D/g, "");
  if (key === "BIRFATURA") {
    const url = test ? s(cfg.bfTestUrl) : s(cfg.bfLiveUrl) || "https://uygulama.edonustur.com";
    if (!url) throw new EInvoiceError("BirFatura test adresi girilmemiş. BirFatura'nın verdiği test adresini girin ya da test ortamı işaretini kaldırın (Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv)");
    if (!s(cfg.bfApiKey) || !s(cfg.bfSecretKey)) throw new EInvoiceError("BirFatura API anahtarı ve gizli anahtarı girilmemiş (Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv)");
    return new BirFaturaProvider({ baseUrl: base(url), apiKey: s(cfg.bfApiKey), secretKey: s(cfg.bfSecretKey), integrationKey: s(cfg.bfIntegrationKey), companyVkn }, http);
  }
  const url = s(test ? cfg.edmDespatchTestUrl : cfg.edmDespatchLiveUrl) || (test ? EDM_DESPATCH_TEST : EDM_DESPATCH_LIVE);
  if (!s(cfg.edmUsername) || !s(cfg.edmPassword)) throw new EInvoiceError("EDM kullanıcı adı ve şifresi girilmemiş (Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv)");
  if (!s(cfg.edmDespatchSenderAlias)) throw new EInvoiceError("EDM e-İrsaliye gönderici etiketi (GB) girilmemiş (Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv)");
  return new EdmProvider({ url: base(url), username: s(cfg.edmUsername), password: s(cfg.edmPassword), senderAlias: s(cfg.edmDespatchSenderAlias), companyVkn }, http);
}

/** Alıcının e-İrsaliye posta kutusu. Kayıtlı kullanıcı değilse GİB'in varsayılan kutusu (mal kâğıt çıktıyla taşınır).
 *  Sorgu başarısızsa önbelleğe bakar; o da yoksa hata (irsaliye gönderilmez, sonra yeniden denenir). */
export async function resolveDespatchAlias(p: DespatchProvider, taxNo: string, chosen?: string | null): Promise<{ alias: string; isUser: boolean; cached: boolean }> {
  const vkn = taxNo.replace(/\D/g, "");
  try {
    const r = await p.lookupDespatchUser(vkn);
    const alias = await pickMailbox("irsaliye", vkn, r.aliases, chosen); // [2026-12-29] birden çok kutuda seçim
    await db.gibTaxpayer.upsert({ where: { vkn }, update: { isDespatchUser: !!alias, despatchAlias: alias }, create: { vkn, title: r.title ?? "", isTaxpayer: false, isDespatchUser: !!alias, despatchAlias: alias } });
    return { alias: alias ?? GIB_DESPATCH_PK, isUser: !!alias, cached: false };
  } catch (e) {
    if (e instanceof MailboxChoiceError) throw e;
    const c = await db.gibTaxpayer.findUnique({ where: { vkn } });
    if (c && c.isDespatchUser != null) return { alias: c.isDespatchUser && c.despatchAlias ? c.despatchAlias : GIB_DESPATCH_PK, isUser: !!c.isDespatchUser, cached: true };
    throw new EInvoiceError(`Alıcının e-İrsaliye kullanıcısı olup olmadığı sorgulanamadı (${e instanceof Error ? safeMsg(e.message, 160) : "bilinmeyen hata"})`, true);
  }
}

type WaybillFull = Waybill & { lines: { name: string; quantity: Prisma.Decimal | number; productId: string | null; serials: string | null; salesOrderLineId: string | null }[] };

/** İrsaliyeden entegratöre gidecek e-İrsaliye belgesi. supplier verilmezse Ayarlar > Genel'den (eksikse hata). */
export async function despatchOutFor(w: WaybillFull, opts: { id: string | null; uuid: string; alias: string; supplier?: Party; issueDate?: Date; noXslt?: boolean }): Promise<OutDespatch> {
  const cust = w.customerId ? await db.customer.findUnique({ where: { id: w.customerId }, select: { name: true, taxNumber: true, nationalId: true, taxOffice: true, email: true, phone: true, addresses: { where: { deletedAt: null }, orderBy: { isPrimary: "desc" }, take: 1, select: { district: true, city: true, neighborhood: true, avenue: true, street: true, buildingNo: true, addressNote: true } } } }) : null;
  if (!cust) throw new EInvoiceError("İrsaliyenin müşterisi bulunamadı");
  const ca = cust.addresses[0];
  const street = ca ? [ca.neighborhood, ca.avenue && `${ca.avenue} Cad.`, ca.street && `${ca.street} Sok.`].filter(Boolean).join(" ") || null : null;
  const prodIds = [...new Set(w.lines.map((l) => l.productId).filter((x): x is string => !!x))];
  const prods = new Map((await db.product.findMany({ where: { id: { in: prodIds } }, select: { id: true, code: true, unit: { select: { code: true } } } })).map((p) => [p.id, p]));
  const order = w.salesOrderId ? await db.salesOrder.findUnique({ where: { id: w.salesOrderId }, select: { docNo: true, createdAt: true } }) : null;
  // posta kodu adresten ayrılır (ilçe / il içinde kalmasın)
  const shipPk = postalIn(w.shipAddress);
  const ship = splitAddress(shipPk ? (w.shipAddress ?? "").replace(new RegExp(`${shipPk.slice(0, 2)}\\s?${shipPk.slice(2)}`), " ").replace(/\s{2,}/g, " ").replace(/,\s*,/g, ",").replace(/[\s,]+$/, "") : w.shipAddress);
  // Fiili sevk: girilen sevk tarihi (yoksa irsaliye tarihi); düzenlemeden önceyse düzenleme anı (e-İrsaliye mal yola çıkmadan düzenlenir).
  const issue = opts.issueDate ?? new Date();
  const sd = w.shipDate ?? w.date;
  return {
    uuid: opts.uuid, id: opts.id, issueDate: issue, shipDate: sd > issue ? sd : issue, typeCode: "SEVK",
    notes: [w.note ?? "", `Sonka irsaliye no: ${w.docNo}`, w.cargoTrackNo ? `Kargo takip no: ${w.cargoTrackNo}` : ""].filter(Boolean),
    supplier: opts.supplier ?? (await companyParty()),
    customer: { vknTckn: (cust.taxNumber || cust.nationalId || "").replace(/\D/g, ""), name: cust.name, taxOffice: cust.taxOffice, street, buildingNo: ca?.buildingNo ?? null, district: ca?.district ?? null, city: ca?.city ?? null, postalZone: ca ? postalIn(ca.addressNote, ca.street, ca.avenue, ca.neighborhood) : null, country: "Türkiye", email: cust.email, phone: cust.phone },
    // posta kodu sevk adresinde ya da müşteri adresinin tarifinde yazılıdır (Sonka'da ayrı alan yok)
    deliveryAddress: ship.city || ship.street ? { ...ship, postalZone: shipPk } : null,
    receiverAlias: opts.alias,
    order: order ? { id: order.docNo, date: order.createdAt } : null,
    driver: w.driverName && w.driverTckn ? { name: w.driverName, tckn: w.driverTckn } : null,
    plate: w.plate, trailerPlate: w.trailerPlate,
    carrier: w.carrierTaxNo && w.carrierName ? { taxNo: w.carrierTaxNo, name: w.carrierName } : null,
    trackingNo: w.cargoTrackNo,
    // Ayarlar > Fatura tasarımı > e-İrsaliye: "göm" açıksa e-İrsaliyede kullanılan tasarım UBL'e eklenir
    xslt: !opts.noXslt && (await despatchEmbed()) ? { name: "sonka-irsaliye.xslt", content: await designXslt(undefined, { doc: "irsaliye" }).catch(() => { throw new EInvoiceError("e-İrsaliyeye gömülecek tasarım (XSLT) hazırlanamadı; Ayarlar > Fatura tasarımı > e-İrsaliye'yi kontrol edin ya da gömmeyi kapatın"); }) } : null,
    lines: w.lines.map((l) => {
      const p = l.productId ? prods.get(l.productId) : undefined;
      return { name: l.name, code: p?.code ?? null, quantity: n(l.quantity), unitCode: unitCodeOf(p?.unit), serials: l.serials };
    }),
  };
}

/** Gönderilmeye hazır mı? Eksik bilgileri kullanıcıya okunur biçimde döner (firma bilgileri dahil). */
export async function despatchCheck(w: WaybillFull): Promise<string[]> {
  const sup = await companyParty().catch((e: Error) => e);
  const probs: string[] = [];
  if (sup instanceof Error) probs.push(sup.message);
  const out = await despatchOutFor(w, { id: null, uuid: "00000000-0000-0000-0000-000000000000", alias: "-", noXslt: true, supplier: sup instanceof Error ? { vknTckn: "-", name: "-" } : sup }).catch((e: Error) => e);
  if (out instanceof Error) return [...probs, out.message];
  return [...probs, ...despatchProblems(out).map((x) => `Eksik: ${x}`)];
}

/** Kesilmiş (BEKLIYOR / HATA) e-İrsaliyeyi entegratöre gönderir. Hata fırlatmaz; sonucu irsaliyeye yazar.
 *  Yeniden gönderimde önce entegratöre aynı ETTN sorulur ki aynı irsaliye iki kez gitmesin. */
export async function deliverDespatch(waybillId: string, opts: { retry?: boolean } = {}): Promise<{ ok: boolean; message: string; no: string | null }> {
  const w = await db.waybill.findUnique({ where: { id: waybillId }, include: { lines: { orderBy: { sort: "asc" } } } });
  if (!w || w.cancelledAt || !w.einvUuid || !w.einvAlias) return { ok: false, message: "İrsaliye gönderilecek durumda değil", no: null };
  if (!w.einvProvider || w.einvProvider === "SIMULASYON") return { ok: false, message: "Bu irsaliye deneme kaydı; entegratöre gönderilmez", no: w.einvNo };
  try {
    const p = await despatchProvider({ provider: w.einvProvider as ProviderKey, testMode: w.einvEnv !== "LIVE" });
    if (opts.retry) {
      const q = await p.despatchStatus(w.einvUuid).catch(() => null);
      if (q?.final) throw new EInvoiceError(`EDM: ${q.text}. Bu irsaliye kesin sonuçlandı; aynı ETTN ile yeniden gönderilmez`);
      if (q && q.state !== "UNKNOWN" && q.state !== "FAIL") return await sent(w.id, w.einvNo ?? q.invoiceNo ?? null, q.text);
    }
    const out = await despatchOutFor(w, { id: w.einvNo, uuid: w.einvUuid, alias: w.einvAlias, issueDate: w.einvSentAt ?? new Date() });
    const probs = despatchProblems(out);
    if (probs.length) throw new EInvoiceError(`Eksik bilgi: ${probs.join("; ")}`);
    try {
      const r = await p.sendDespatch(out);
      return await sent(w.id, w.einvNo ?? r.invoiceNo ?? null, r.status ?? null);
    } catch (e) {
      // [2026-12-29] faturadaki gibi: aynı ETTN entegratörde varsa kaydedilir; yoksa yalnız EDM testte yeni test numarasıyla bir kez
      if (!(e instanceof EInvoiceError) || !isDuplicateNo(e.message)) throw e;
      const q = await p.despatchStatus(w.einvUuid).catch(() => null);
      if (q?.final) throw new EInvoiceError(`EDM: ${q.text}. Bu irsaliye kesin sonuçlandı; aynı ETTN ile yeniden gönderilmez`);
      if (q && q.state !== "UNKNOWN" && q.state !== "FAIL") return await sent(w.id, w.einvNo ?? q.invoiceNo ?? null, q.text);
      if (q?.state !== "UNKNOWN" || w.einvEnv === "LIVE" || w.einvProvider !== "EDM") throw e;
      const no = await uniqueTestNo("IRT", thisYear(), async (x) => !!(await db.waybill.findFirst({ where: { einvNo: x }, select: { id: true } })));
      await db.waybill.update({ where: { id: w.id }, data: { einvNo: no } });
      const r = await p.sendDespatch({ ...out, id: no });
      return await sent(w.id, no, r.status ?? null);
    }
  } catch (e) {
    const msg = e instanceof EInvoiceError ? e.message : "Entegratöre gönderilirken beklenmeyen bir hata oldu";
    if (!(e instanceof EInvoiceError)) console.error("[e-irsaliye] gönderim hatası", waybillId, e instanceof Error ? e.name : "");
    // Aynı anda başka bir istek gönderimi başarıyla bitirdiyse GONDERILDI ezilmez.
    await db.waybill.updateMany({ where: { id: w.id, einvStatus: { not: "GONDERILDI" } }, data: { einvStatus: "HATA", einvError: safeMsg(msg, 500) } });
    return { ok: false, message: msg, no: w.einvNo };
  }
}

async function sent(id: string, no: string | null, gib: string | null) {
  await db.waybill.update({ where: { id }, data: { einvStatus: "GONDERILDI", einvNo: no, einvGibStatus: gib ? safeMsg(gib, 200) : null, einvError: null } });
  await archiveDespatch(id);
  return { ok: true, message: "Entegratöre gönderildi", no };
}

/** Resmi e-İrsaliyenin kopyası: UPLOAD_DIR/.einv-arsiv/irs-<id>.xml|pdf (nokta ile başlayan klasör /api/dosya'dan verilmez).
 *  En iyi çaba: entegratör belgeyi hazırlamadıysa sonraki durum sorgusunda yeniden denenir. */
// [2026-12-29] final değilse ara kopya: dosyalar yazılır ama einvArchived açılmaz (sonraki istekte yenilenir).
// Durum "başarılı" olunca (final) son, imzalı hâl yazılır ve einvArchived = true.
export async function archiveDespatch(id: string, final = false): Promise<boolean> {
  const w = await db.waybill.findUnique({ where: { id }, select: { id: true, einvUuid: true, einvProvider: true, einvEnv: true, einvArchived: true } });
  if (!w?.einvUuid || !w.einvProvider || w.einvProvider === "SIMULASYON" || w.einvArchived) return !!w?.einvArchived;
  try {
    const { mkdir, writeFile } = await import("node:fs/promises");
    const path = await import("node:path");
    const { UPLOAD_DIR } = await import("@/lib/upload");
    const p = await despatchProvider({ provider: w.einvProvider as ProviderKey, testMode: w.einvEnv !== "LIVE" });
    const xml = await p.downloadDespatch(w.einvUuid, "xml");
    const pdf = await p.downloadDespatch(w.einvUuid, "pdf").catch(() => null);
    const folder = path.join(UPLOAD_DIR, EINV_ARCHIVE);
    await mkdir(folder, { recursive: true });
    const safe = `irs-${w.id.replace(/[^a-z0-9]/gi, "")}`;
    const pdfOk = !!pdf && pdf.bytes.subarray(0, 4).toString() === "%PDF";
    await writeFile(path.join(folder, `${safe}.xml`), xml.bytes);
    if (pdfOk) await writeFile(path.join(folder, `${safe}.pdf`), pdf.bytes);
    if (final && pdfOk) await db.waybill.update({ where: { id: w.id }, data: { einvArchived: true } });
    return true;
  } catch { return false; }
}

/** Arşivlenmiş resmi kopyanın dosya yolu (yoksa null). */
export async function despatchArchivePath(id: string, format: "pdf" | "xml"): Promise<string | null> {
  const path = await import("node:path");
  const { existsSync } = await import("node:fs");
  const { UPLOAD_DIR } = await import("@/lib/upload");
  const f = path.join(UPLOAD_DIR, EINV_ARCHIVE, `irs-${id.replace(/[^a-z0-9]/gi, "")}.${format}`);
  return existsSync(f) ? f : null;
}
