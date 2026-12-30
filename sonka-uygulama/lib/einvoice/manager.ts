// e-Fatura / e-Arşiv bağlantı yöneticisi: ayarları okur, entegratörü (BirFatura ya da EDM) kurar, faturayı UBL'e çevirip gönderir.
// Kesim (status SENT, cari, stok) ile gönderim ayrıdır: gönderim hatası kaydı geri almaz, faturada einvStatus HATA + errorMessage olur.
import "server-only";
import type { Invoice } from "@prisma/client";
import { db } from "@/lib/db";
import { integration } from "@/lib/integrationCfg";
import { getSettings } from "@/lib/settings";
import { CO_ADDR } from "@/lib/company";
import { base, sendBytes, NetError } from "@/lib/net";
import { asLines } from "@/lib/invoice";
import { asSaleInfo } from "../saleInfo";
import { despatchRefs } from "@/lib/waybill-core";
import { BirFaturaProvider } from "./birfatura";
import { EdmProvider } from "./edm";
import { buildOut, splitAddress } from "./build";
import { designXslt } from "./xsltData";
import { invoiceLookFull } from "@/lib/bank";
import { EInvoiceError, safeMsg, type EInvoiceProvider, type EinvKind, type Http, type OutInvoice, type Party, type ProviderKey } from "./types";
import { pickMailbox, MailboxChoiceError } from "./mailbox";
import { jl } from "@/lib/jsonList";
import { uniqueTestNo, isDuplicateNo } from "./testNo";
import { thisYear } from "@/lib/doc-counter";
import { unitCodeOf } from "./unitCodes";

export type EinvMode = "KAPALI" | "PASIF" | "AKTIF";
export const EINV_KEY = "EFATURA";
export const EINV_STATUS: Record<string, string> = { BEKLIYOR: "Gönderilmedi", GONDERILDI: "Entegratöre gönderildi", HATA: "Gönderilemedi" };
export const PROVIDER_LABEL: Record<string, string> = { BIRFATURA: "BirFatura", EDM: "EDM", SIMULASYON: "Deneme (Sonka içinde)", HARICI: "Başka yerde kesildi" };
/** [MÜŞTERİ 2026-12-28] HARICI: Wolvox ya da GİB portalında kesilmiş satış faturası, Sonka'da yalnız kaydedildi (cari, stok).
 *  Entegratöre gitmez; SIMULASYON gibi gönderim, durum sorgusu ve resmi PDF / XML adımlarının dışındadır. */
export const viaIntegrator = (p: string | null | undefined): p is ProviderKey => p === "BIRFATURA" || p === "EDM";
/** Türkçe ekler: "BirFatura'ya / EDM'ye", "BirFatura'dan / EDM'den" */
export const PROVIDER_TO: Record<string, string> = { BIRFATURA: "BirFatura'ya", EDM: "EDM'ye" };
export const PROVIDER_FROM: Record<string, string> = { BIRFATURA: "BirFatura'dan", EDM: "EDM'den" };

const s = (v: unknown) => (typeof v === "string" ? v.trim() : v == null ? "" : String(v));

/** Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv durumu. Kapalıysa fatura kesilmez; PASİF yerel deneme kesimi yapar (resmi değil). */
export async function einvState() {
  const [row, gibCount] = await Promise.all([integration(EINV_KEY), db.gibTaxpayer.count({ where: { isTaxpayer: true } })]);
  const cfg = row?.cfg ?? {};
  const mode: EinvMode = !row?.enabled ? "KAPALI" : s(cfg.mode) === "AKTIF" ? "AKTIF" : "PASIF";
  const provider: ProviderKey = s(cfg.provider) === "EDM" ? "EDM" : "BIRFATURA";
  const env: "TEST" | "LIVE" = mode === "AKTIF" && row?.testMode === false ? "LIVE" : "TEST";
  // Ayarlardan girilen portal adresi sayfada bağlantı olur: yalnız http(s) (javascript: gibi adresler çalıştırılmasın)
  const rawPortal = s(provider === "EDM" ? cfg.edmPortalUrl : cfg.bfPortalUrl);
  const portalUrl = /^https?:\/\/[^\s"'<>]+$/i.test(rawPortal) ? rawPortal : null;
  return {
    mode, provider, env, gibCount, portalUrl,
    active: mode !== "KAPALI",
    label: mode === "AKTIF" ? `${PROVIDER_LABEL[provider]}${env === "TEST" ? " (test ortamı)" : ""}` : mode === "PASIF" ? "Deneme kesimi (resmi değil)" : "Kapalı",
    scenario: s(cfg.scenario) === "TICARI" ? ("TICARI" as const) : ("TEMEL" as const),
    zeroVatCode: s(cfg.zeroVatCode) || "351",
    lowCredit: Number(cfg.lowCreditThreshold) || 0,
    // [2026-12-29] EDM'de e-Fatura gönderici etiketi (GB) yoksa fatura kesilmeden önce söylenir (önce kesilip sonra gönderilemiyordu)
    edmSenderAliasMissing: provider === "EDM" && !s(cfg.edmSenderAlias),
  };
}
export type EinvState = Awaited<ReturnType<typeof einvState>>;

/** İstek: lib/net.ts korumalarıyla (yerel ağ engeli, zaman aşımı). Ağ hatası tekrar denenebilir hata olur. */
const http: Http = async (url, init) => {
  try { return await sendBytes(url, init); } catch (e) {
    if (e instanceof NetError) throw new EInvoiceError(e.message, true);
    throw e;
  }
};

/** Seçili entegratör. Bilgi eksikse okunur hata verir (hangi alanın eksik olduğunu söyler, değerini yazmaz). */
export async function einvProvider(opts: { provider?: ProviderKey; testMode?: boolean } = {}): Promise<EInvoiceProvider> {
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
  const url = s(test ? cfg.edmTestUrl : cfg.edmLiveUrl) || (test ? "https://test.edmbilisim.com.tr/EFaturaEDM21ea/EFaturaEDM.svc" : "https://portal2.edmbilisim.com.tr/EFaturaEDM/EFaturaEDM.svc");
  if (!s(cfg.edmUsername) || !s(cfg.edmPassword)) throw new EInvoiceError("EDM kullanıcı adı ve şifresi girilmemiş (Ayarlar > Entegrasyonlar > e-Fatura / e-Arşiv)");
  return new EdmProvider({ url: base(url), username: s(cfg.edmUsername), password: s(cfg.edmPassword), senderAlias: s(cfg.edmSenderAlias), companyVkn }, http);
}

/** Satıcı (kendi firmamız): Ayarlar > Genel. e-Fatura için unvan, VKN/TCKN, vergi dairesi, il ve ilçe gerekir. */
export async function companyParty(): Promise<Party> {
  const { party, missing } = await companyPartyLoose();
  if (missing.length) throw new EInvoiceError(`Firma bilgilerinde eksik var: ${missing.join(", ")} (Ayarlar > Genel)`);
  return party;
}

/** Örnek görünüm için: Genel ayarlardaki firma bilgisi, eksik zorunlu alanlar "-" ile doldurulur ve listelenir. */
export async function companyPartyLoose(): Promise<{ party: Party; missing: string[] }> {
  const keys = ["companyName", "companyTaxNumber", "companyTaxOffice", "companyMersisNo", "companyTradeRegistryNo", "companyPhones", "companyEmails", "companyWebsite", ...Object.values(CO_ADDR)];
  const c = await getSettings(keys);
  const vkn = s(c.companyTaxNumber).replace(/\D/g, "");
  const missing = [!s(c.companyName) && "firma unvanı", !/^\d{10,11}$/.test(vkn) && "vergi no (10 hane) ya da TC kimlik no (11 hane)", !s(c.companyTaxOffice) && "vergi dairesi", !s(c[CO_ADDR.city]) && "il", !s(c[CO_ADDR.district]) && "ilçe"].filter((x): x is string => !!x);
  const street = [s(c[CO_ADDR.neighborhood]), s(c[CO_ADDR.avenue]) && `${s(c[CO_ADDR.avenue])} Cad.`, s(c[CO_ADDR.street]) && `${s(c[CO_ADDR.street])} Sok.`, s(c[CO_ADDR.apartmentName])].filter(Boolean).join(" ");
  const phone = ((c.companyPhones as { number?: string }[] | undefined) ?? []).map((p) => s(p.number)).find(Boolean) ?? null;
  const email = ((c.companyEmails as { email?: string }[] | undefined) ?? []).map((p) => s(p.email)).find(Boolean) ?? null;
  const party: Party = { vknTckn: /^\d{10,11}$/.test(vkn) ? vkn : "-", name: s(c.companyName) || "-", taxOffice: s(c.companyTaxOffice) || "-", street: street || null, buildingNo: s(c[CO_ADDR.buildingNo]) || null, district: s(c[CO_ADDR.district]) || "-", city: s(c[CO_ADDR.city]) || "-", country: "Türkiye", phone, email, website: s(c.companyWebsite) || null, mersisNo: s(c.companyMersisNo).replace(/\D/g, "") || null, tradeRegistryNo: s(c.companyTradeRegistryNo) || null };
  return { party, missing };
}

/** Alıcı e-Fatura mükellefi mi? Entegratöre sorar, sonucu GibTaxpayer'a yazar. Sorgu başarısızsa önbellekteki sonuca bakar;
 *  önbellek de yoksa hata verir (fatura kesilmeden önce durur). VKN/TCKN yoksa e-Arşiv. */
export async function resolveKind(p: EInvoiceProvider, taxNo: string | null, chosen?: string | null): Promise<{ kind: EinvKind; alias: string | null; cached: boolean }> {
  const vkn = (taxNo ?? "").replace(/\D/g, "");
  if (!/^\d{10,11}$/.test(vkn) || vkn === "11111111111") return { kind: "EARSIV", alias: null, cached: false };
  try {
    const r = await p.lookupTaxpayer(vkn);
    // [2026-12-29] Birden çok posta kutusunda seçilen kutu (seçim yoksa hata, sayfa sorar)
    const alias = r.isTaxpayer ? await pickMailbox("fatura", vkn, r.aliases, chosen) : r.aliases[0] ?? null;
    const isTaxpayer = r.isTaxpayer && !!alias;
    await db.gibTaxpayer.upsert({ where: { vkn }, update: { isTaxpayer, alias, title: r.title ?? undefined }, create: { vkn, isTaxpayer, alias, title: r.title ?? "" } });
    return { kind: isTaxpayer ? "EFATURA" : "EARSIV", alias: isTaxpayer ? alias : null, cached: false };
  } catch (e) {
    if (e instanceof MailboxChoiceError) throw e;
    const c = await db.gibTaxpayer.findUnique({ where: { vkn } });
    if (c) return { kind: c.isTaxpayer && c.alias ? "EFATURA" : "EARSIV", alias: c.isTaxpayer ? c.alias : null, cached: true };
    throw new EInvoiceError(`Alıcının e-Fatura mükellefiyeti sorgulanamadı (${e instanceof Error ? safeMsg(e.message, 160) : "bilinmeyen hata"}). Fatura kesilmedi; biraz sonra yeniden deneyin.`, true);
  }
}

/** Kesilmiş faturadan entegratöre gidecek belge. */
export async function outFor(inv: Invoice, st: EinvState, supplier?: Party): Promise<OutInvoice> {
  const lines = asLines(inv.lines);
  const prodIds = [...new Set(lines.map((l) => l.productId).filter((x): x is string => !!x))];
  const units = new Map((await db.product.findMany({ where: { id: { in: prodIds } }, select: { id: true, code: true, barcode: true, unit: { select: { code: true, name: true } } } })).map((p) => [p.id, p]));
  const customer = inv.customerId ? await db.customer.findUnique({ where: { id: inv.customerId }, select: { email: true, phone: true, addresses: { take: 1, select: { district: true, city: true } } } }) : null;
  // Adres faturada "..., İlçe / İl" biçiminde saklanır; ayrıştırılamazsa müşteri kartındaki ilk adresin il / ilçesi kullanılır.
  const addr = splitAddress(inv.buyerAddress);
  const ca = customer?.addresses[0];
  if (!addr.city && ca?.city) Object.assign(addr, { district: ca.district ?? null, city: ca.city });
  const kind = (inv.kind ?? "EARSIV") as EinvKind;
  // tevkifat ve istisna kodlarının adları (Ayarlar > Fatura tanımları)
  const codes = [...new Set(lines.flatMap((l) => [l.withholdingCode, l.exemptionCode]).filter((x): x is string => !!x))];
  const defs = codes.length ? await db.taxCode.findMany({ where: { code: { in: codes } }, select: { kind: true, code: true, name: true, rate: true } }) : [];
  const def = (k: string, c: string | null | undefined) => (c ? defs.find((d) => d.kind === k && d.code === c) : undefined);
  const currency = inv.currency || "TRY";
  // ödeme: faturanın para birimindeki belgelerde gösterilen (varsayılan önce) banka hesabı
  const bank = await db.bankAccount.findFirst({ where: { kind: { not: "KREDI_KARTI" }, currency: currency as never, iban: { not: null }, closedAt: null, OR: [{ isDefault: true }, { showOnDocs: true }] }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] });
  const ex = inv.type === "IHRACAT" && inv.exportInfo && typeof inv.exportInfo === "object" ? (inv.exportInfo as { incoterm?: string; transport?: string; country?: string; buyerTaxId?: string | null }) : null;
  // Ayarlar > Fatura tasarımı "kesilen faturaya göm" açıksa görüntüleme şablonu UBL'e eklenir
  const look = await invoiceLookFull();
  // [2026-12-21] e-Arşivde ayrı XSLT tasarımı seçildiyse o gömülür; seçilmediyse faturanınki (designXslt içinde)
  const xslt = look.embedXslt ? { name: kind === "EARSIV" ? "sonka-earsiv.xslt" : "sonka-fatura.xslt", content: await designXslt(look, { doc: kind === "EARSIV" ? "earsiv" : "fatura" }) } : null;
  const out = buildOut({
    uuid: inv.uuid!, id: inv.invoiceNo, issueDate: inv.issuedAt ?? new Date(), kind,
    scenario: (inv.scenario === "TICARI" ? "TICARI" : "TEMEL"), type: inv.type,
    supplier: supplier ?? (await companyParty()),
    customer: { vknTckn: (inv.buyerTaxNo ?? "").replace(/\D/g, ""), name: inv.buyerName ?? "", taxOffice: inv.buyerTaxOffice, ...addr, country: "Türkiye", email: customer?.email ?? null, phone: customer?.phone ?? null },
    senderAlias: null, receiverAlias: kind === "EFATURA" ? inv.receiverAlias : null,
    lines: lines.map((l) => {
      const p = l.productId ? units.get(l.productId) : undefined;
      const w = def("TEVKIFAT", l.withholdingCode), e = def("ISTISNA", l.exemptionCode);
      return {
        name: l.name, code: p?.code ?? null, barcode: p?.barcode ?? null, quantity: Number(l.quantity), unitPrice: Number(l.unitPrice), vatRate: Number(l.vatRate), discountPct: Number(l.discountPct) || 0, unitCode: p?.unit ? unitCodeOf(p.unit) : null, unitName: p?.unit?.name ?? null,
        exemptionCode: l.exemptionCode ?? null, exemptionReason: e?.name ?? null,
        withholdingCode: l.withholdingCode ?? null, withholdingName: w?.name ?? null, withholdingRate: l.withholdingCode ? Number(l.withholdingRate ?? w?.rate ?? 0) : null, gtip: l.gtip ?? null,
      };
    }),
    notes: [inv.note], docNo: inv.docNo, words: look.fields.yaziyla,
    ref: inv.type === "IADE" && inv.refInvoiceNo && inv.refInvoiceDate ? { id: inv.refInvoiceNo, date: inv.refInvoiceDate } : null,
    despatch: await despatchRefs(db, lines),
    // [2026-12-30] istisna sebebi boş giderse GİB reddeder: 351 dışındaki kodun adı Fatura tanımlarından
    zeroVat: { code: st.zeroVatCode, reason: st.zeroVatCode === "351" ? "KDV - İstisna Olmayan Diğer" : (await db.taxCode.findFirst({ where: { kind: "ISTISNA", code: st.zeroVatCode }, select: { name: true } }))?.name || `İstisna kodu ${st.zeroVatCode}` },
    currency, fxRate: currency === "TRY" ? null : Number(inv.fxRate) || null,
    discountPct: inv.discountPct == null ? null : Number(inv.discountPct), discountAmount: inv.discountAmount == null ? null : Number(inv.discountAmount),
    payment: bank?.iban ? { iban: bank.iban, currency, dueDate: inv.dueDate } : null,
    saleInfo: asSaleInfo(inv.saleInfo),
    export: ex ? { incoterm: ex.incoterm ?? "", transport: ex.transport ?? "", country: ex.country ?? "", buyer: { vknTckn: ex.buyerTaxId ?? "", name: inv.buyerName ?? "", street: addr.street, district: addr.district, city: addr.city, country: ex.country ?? "" } } : null,
    });
  return { ...out, xslt };
}

/** Kesilmiş faturayı entegratöre gönderir. Sonuç faturaya yazılır; hata fırlatmaz, durumu döner.
 *  Yeniden gönderimde aynı ETTN kullanılır; önce entegratöre durum sorulur ki aynı fatura iki kez gitmesin. */
export async function deliver(invoiceId: string, opts: { retry?: boolean } = {}): Promise<{ ok: boolean; message: string; invoiceNo: string | null }> {
  const inv = await db.invoice.findUnique({ where: { id: invoiceId } });
  if (!inv || inv.status !== "SENT" || !inv.uuid) return { ok: false, message: "Fatura gönderilecek durumda değil", invoiceNo: null };
  if (!viaIntegrator(inv.einvProvider)) return { ok: false, message: inv.einvProvider === "HARICI" ? "Bu fatura başka yerde kesildi; entegratöre gönderilmez" : "Bu fatura deneme kesimiyle kesildi; entegratöre gönderilmez", invoiceNo: inv.invoiceNo };
  const st = await einvState();
  try {
    const p = await einvProvider({ provider: inv.einvProvider as ProviderKey, testMode: inv.environment !== "LIVE" });
    if (opts.retry) {
      const q = await p.status(inv.uuid, (inv.kind ?? "EARSIV") as EinvKind).catch(() => null);
      if (q?.final) throw new EInvoiceError(`EDM: ${q.text}. Bu fatura kesin sonuçlandı; aynı ETTN ile yeniden gönderilmez`);
      if (q && q.state !== "UNKNOWN" && q.state !== "FAIL") return await sent(inv, inv.invoiceNo ?? q.invoiceNo ?? null, q.text);
    }
    const out = await outFor(inv, st);
    try {
      const r = await p.send(out);
      return await sent(inv, inv.invoiceNo ?? r.invoiceNo ?? null, r.status ?? null);
    } catch (e) {
      // [2026-12-29] "Bu fatura daha önce gönderildi": önce bu ETTN entegratörde var mı bakılır (cevabı gelmemiş eski gönderim
      // ise kaydedilir, çift fatura olmaz). Yoksa numara başkasınındır: yalnız EDM test ortamında yeni test numarasıyla bir kez gönderilir.
      if (!(e instanceof EInvoiceError) || !isDuplicateNo(e.message)) throw e;
      const kind = (inv.kind ?? "EARSIV") as EinvKind;
      const q = await p.status(inv.uuid, kind).catch(() => null);
      if (q?.final) throw new EInvoiceError(`EDM: ${q.text}. Bu fatura kesin sonuçlandı; aynı ETTN ile yeniden gönderilmez`);
      if (q && q.state !== "UNKNOWN" && q.state !== "FAIL") return await sent(inv, inv.invoiceNo ?? q.invoiceNo ?? null, q.text);
      if (q?.state !== "UNKNOWN" || inv.environment === "LIVE" || inv.einvProvider !== "EDM") throw e;
      const no = await uniqueTestNo(kind === "EFATURA" ? "EFT" : "ARS", thisYear(), async (x) => !!(await db.invoice.findFirst({ where: { invoiceNo: x, direction: "GIDEN" }, select: { id: true } })));
      await renumberTest(inv, no);
      const r = await p.send({ ...out, id: no });
      return await sent({ ...inv, invoiceNo: no }, no, r.status ?? null);
    }
  } catch (e) {
    const msg = e instanceof EInvoiceError ? e.message : "Entegratöre gönderilirken beklenmeyen bir hata oldu";
    if (!(e instanceof EInvoiceError)) console.error("[e-fatura] gönderim hatası", invoiceId, e instanceof Error ? e.name : "");
    await db.invoice.update({ where: { id: inv.id }, data: { einvStatus: "HATA", errorMessage: safeMsg(msg, 500) } });
    return { ok: false, message: msg, invoiceNo: inv.invoiceNo };
  }
}

/** EDM test ortamında başkasının kullandığı numara yerine yeni test numarası; bağlı servis ve satışlardaki fatura no da değişir. */
async function renumberTest(inv: Invoice, no: string) {
  await db.$transaction(async (tx) => {
    await tx.invoice.update({ where: { id: inv.id }, data: { invoiceNo: no } });
    const was = inv.invoiceNo ?? inv.docNo;
    if (inv.type === "IADE" || !was) return;
    if (jl(inv.workOrderIds).length) await tx.workOrder.updateMany({ where: { id: { in: jl(inv.workOrderIds) }, externalInvoiceNo: was }, data: { externalInvoiceNo: no } });
    const saleIds = [...new Set(asLines(inv.lines).map((l) => l.source).filter((x): x is string => !!x && x.startsWith("SALE:")).map((x) => x.slice(5)))];
    if (saleIds.length) await tx.sale.updateMany({ where: { id: { in: saleIds }, externalInvoiceNo: was }, data: { externalInvoiceNo: no } });
  });
}

async function sent(inv: Invoice, invoiceNo: string | null, gibStatus: string | null) {
  await db.$transaction(async (tx) => {
    await tx.invoice.update({ where: { id: inv.id }, data: { einvStatus: "GONDERILDI", einvSentAt: new Date(), einvGibStatus: gibStatus ? safeMsg(gibStatus, 200) : null, errorMessage: null, invoiceNo } });
    // Entegratör numarayı gönderimde verdiyse (BirFatura) bağlı iş ve satışlardaki fatura no da güncellenir.
    if (invoiceNo && invoiceNo !== inv.invoiceNo && inv.type !== "IADE") {
      const was = inv.invoiceNo ?? inv.docNo;
      if (jl(inv.workOrderIds).length) await tx.workOrder.updateMany({ where: { id: { in: jl(inv.workOrderIds) }, externalInvoiceNo: was }, data: { externalInvoiceNo: invoiceNo } });
      const saleIds = [...new Set(asLines(inv.lines).map((l) => l.source).filter((x): x is string => !!x && x.startsWith("SALE:")).map((x) => x.slice(5)))];
      if (saleIds.length) await tx.sale.updateMany({ where: { id: { in: saleIds }, externalInvoiceNo: was }, data: { externalInvoiceNo: invoiceNo } });
    }
  });
  await archiveEinv(inv.id);
  return { ok: true, message: "Entegratöre gönderildi", invoiceNo };
}

/** Resmi belgenin kopyası: entegratördeki UBL XML ve PDF, UPLOAD_DIR/.einv-arsiv/<faturaId>.xml|pdf. Nokta ile başlayan klasör
 *  /api/dosya'dan verilmez; yalnız yetkili kullanıcıya /fatura-pdf/<id>/entegrator ile açılır. Hata vermez (en iyi çaba):
 *  entegratör belgeyi henüz hazırlamadıysa sonraki durum sorgusunda yeniden denenir.
 *  [2026-12-29] Gönderim anındaki kopya ara kopyadır (xmlUrl = "arsiv-ara"; EDM'de henüz imzasız olabilir). Durum "başarılı"
 *  olunca (final) kopya yenilenir ve xmlUrl = "arsiv" olur; ondan sonra bir daha indirilmez. Gelen fatura zaten son hâlidir. */
export const EINV_ARCHIVE = ".einv-arsiv";
export async function archiveEinv(invoiceId: string, final = false): Promise<boolean> {
  const inv = await db.invoice.findUnique({ where: { id: invoiceId }, select: { id: true, uuid: true, kind: true, einvProvider: true, environment: true, direction: true, xmlUrl: true } });
  if (!inv?.uuid || !viaIntegrator(inv.einvProvider)) return false;
  const last = final || inv.direction === "GELEN";
  if (inv.xmlUrl === "arsiv" || (!last && inv.xmlUrl === "arsiv-ara")) return true;
  try {
    const { mkdir, writeFile } = await import("node:fs/promises");
    const path = await import("node:path");
    const { UPLOAD_DIR } = await import("@/lib/upload");
    const p = await einvProvider({ provider: inv.einvProvider as ProviderKey, testMode: inv.environment !== "LIVE" });
    const dir = inv.direction === "GELEN" ? "IN" : "OUT";
    const xml = await p.download(inv.uuid, (inv.kind ?? "EARSIV") as EinvKind, "xml", dir);
    const pdf = await p.download(inv.uuid, (inv.kind ?? "EARSIV") as EinvKind, "pdf", dir).catch(() => null);
    const folder = path.join(UPLOAD_DIR, EINV_ARCHIVE);
    await mkdir(folder, { recursive: true });
    const safe = inv.id.replace(/[^a-z0-9]/gi, "");
    const pdfOk = !!pdf && pdf.bytes.subarray(0, 4).toString() === "%PDF";
    await writeFile(path.join(folder, `${safe}.xml`), xml.bytes);
    if (pdfOk) await writeFile(path.join(folder, `${safe}.pdf`), pdf.bytes);
    // son hâl ancak PDF de geldiyse kesinleşir; gelmediyse ara kopya kalır, sonra yeniden denenir
    await db.invoice.update({ where: { id: inv.id }, data: { xmlUrl: last && pdfOk ? "arsiv" : "arsiv-ara" } });
    return true;
  } catch { return false; }
}
