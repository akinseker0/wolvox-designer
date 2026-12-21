// BirFatura (edonustur.com) OutEBelgeV2 REST/JSON sağlayıcısı.
// Her istek POST {adres}/api/OutEBelgeV2/{uç}; kimlik X-Api-Key / X-Secret-Key / X-Integration-Key başlıklarıyla, oturum yok.
// Yanıt zarfı { Success, Message, Code, Result }.
// Satış faturası JSON modelle gider (UBL'i BirFatura üretir); iade UBL olarak zip içinde SendDocument ile gider.
// Uç, canlı adres ve model alan adları kullanıcının kendi ERP'si (kadir) ile karşılaştırıldı ve uyumlu (2026-12-12).
// Test sunucusu adresi bilinmiyor: ayarda boşsa test ortamında gönderim yapılmaz. Canlıya çıkmadan bir faturayla denenmeli.
import { EInvoiceError, safeMsg, type DespatchProvider, type EInvoiceProvider, type EinvKind, type Http, type IncomingDoc, type OutInvoice } from "./types";
import { buildDespatchUbl, type OutDespatch } from "./despatch";
import { buildUbl, trDateTime } from "./ubl";
import { isZip, unzipFirst, zipOne } from "./zip";

export type BirFaturaConfig = { baseUrl: string; apiKey: string; secretKey: string; integrationKey: string; companyVkn: string };

export const BIRFATURA_LIVE = "https://uygulama.edonustur.com";

type Obj = Record<string, unknown>;
/** Büyük/küçük harf ayrımsız alan okur (istemciler camelCase ve PascalCase kullanıyor). */
export function pick(o: unknown, ...keys: string[]): unknown {
  if (!o || typeof o !== "object") return undefined;
  const map = new Map(Object.keys(o as Obj).map((k) => [k.toLowerCase(), k]));
  for (const k of keys) { const real = map.get(k.toLowerCase()); if (real !== undefined && (o as Obj)[real] != null) return (o as Obj)[real]; }
  return undefined;
}
const str = (v: unknown) => (v == null ? null : String(v));
const num = (v: unknown) => (v == null || v === "" || isNaN(Number(v)) ? null : Number(v));
const asArray = (v: unknown): unknown[] => (Array.isArray(v) ? v : v && typeof v === "object" ? ((pick(v, "objects", "documents", "items", "list", "data") as unknown[]) ?? [v]) : []);
const r2 = (v: number) => Math.round(v * 100) / 100;

const r4 = (n: number) => Math.round(n * 10000) / 10000;

export class BirFaturaProvider implements EInvoiceProvider, DespatchProvider {
  readonly key = "BIRFATURA" as const;
  readonly label = "BirFatura";
  constructor(private cfg: BirFaturaConfig, private http: Http) {}

  private async call(endpoint: string, body: unknown, timeoutMs = 30_000): Promise<unknown> {
    const { baseUrl, apiKey, secretKey, integrationKey } = this.cfg;
    if (!apiKey || !secretKey) throw new EInvoiceError("BirFatura API anahtarı ve gizli anahtar girilmemiş");
    const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json", "X-Api-Key": apiKey, "X-Secret-Key": secretKey };
    if (integrationKey) headers["X-Integration-Key"] = integrationKey;
    const res = await this.http(`${baseUrl.replace(/\/$/, "")}/api/OutEBelgeV2/${endpoint}`, { method: "POST", headers, body: JSON.stringify(body), timeoutMs });
    if (res.status === 401 || res.status === 403) throw new EInvoiceError("BirFatura anahtarları kabul etmedi (yetki hatası)");
    let json: unknown = null;
    try { json = JSON.parse(res.text); } catch { /* aşağıda */ }
    if (!json || typeof json !== "object") throw new EInvoiceError(`BirFatura beklenmeyen yanıt verdi (HTTP ${res.status})`, res.status >= 500);
    const ok = pick(json, "Success");
    if (ok !== true) {
      const msg = safeMsg(pick(json, "Message") ?? `HTTP ${res.status}`);
      const code = pick(json, "Code");
      throw new EInvoiceError(`BirFatura: ${msg}${code != null && code !== "" ? ` (kod ${safeMsg(code, 20)})` : ""}`, res.status >= 500);
    }
    return pick(json, "Result");
  }

  async creditsLeft() {
    const r = await this.call("GetNumberOfCredits", { kn: this.cfg.companyVkn });
    const v = typeof r === "object" ? pick(r, "numberOfCredits", "credits", "credit", "remainingCredits", "count", "value") : r;
    return num(v);
  }

  async testConnection() {
    if (!this.cfg.companyVkn) throw new EInvoiceError("Firma vergi numarası girilmemiş (Ayarlar > Genel)");
    const credits = await this.creditsLeft();
    return { message: "BirFatura hesabına bağlanıldı", credits };
  }

  async lookupTaxpayer(vkn: string) {
    const r = await this.call("GetUserPK", { kn: vkn });
    const list = asArray(r);
    const aliases = list.map((x) => (typeof x === "string" ? x : str(pick(x, "identifier", "alias", "pk")))).filter((x): x is string => !!x);
    const title = list.length ? str(pick(list[0], "title", "name", "unvan")) : null;
    return { isTaxpayer: aliases.length > 0, aliases, title };
  }

  /** BirFatura'nın sipariş tabanlı fatura modeli (yalnız satış). Alan adları kullanıcının kendi ERP'siyle (kadir) karşılaştırıldı. */
  model(inv: OutInvoice): Obj {
    const c = inv.customer;
    const when = inv.issueDate.toISOString();
    const discIncl = inv.lines.reduce((a, l) => a + l.discount * (1 + l.vatRate / 100), 0);
    return {
      orderCode: inv.orderRef || inv.uuid,
      orderDate: when,
      invoiceDate: when,
      ettn: inv.uuid,
      isDocumentNoAuto: true,
      invoiceExplanation: inv.notes.join(" ").slice(0, 500),
      ...(inv.kind === "EFATURA" && inv.receiverAlias ? { receiverTag: inv.receiverAlias } : {}),
      billingName: c.name,
      billingAddress: [c.street, c.buildingNo].filter(Boolean).join(" ") || c.district || c.city || "-",
      billingTown: c.district || "",
      billingCity: c.city || "",
      billingPhone: c.phone || "",
      billingMobilePhone: "",
      taxOffice: c.taxOffice || "",
      taxNo: c.vknTckn,
      email: c.email || "",
      currency: inv.currency,
      currencyRate: 1,
      totalPaidTaxExcluding: inv.totals.taxExclusive,
      totalPaidTaxIncluding: inv.totals.payable,
      productsTotalTaxExcluding: inv.totals.lineExtension,
      productsTotalTaxIncluding: inv.totals.payable,
      discountTotalTaxExcluding: inv.totals.lineDiscount,
      discountTotalTaxIncluding: r2(discIncl),
      orderDetails: inv.lines.map((l) => ({
        productCode: l.code || "",
        barcode: l.barcode || "",
        productName: l.name,
        productQuantityType: l.unitName,
        productQuantity: l.quantity,
        vatRate: l.vatRate,
        productUnitPriceTaxExcluding: l.unitPrice,
        productUnitPriceTaxIncluding: Math.round(l.unitPrice * (1 + l.vatRate / 100) * 10000) / 10000,
        // kadir ERP'deki gibi: yüzde indirim her satırda 1 (tamsayı), birim başına indirim tutarı KDV hariç ve dahil
        discountIsPercentUnit: 1,
        discountRateUnit: l.discountPct,
        discountUnitTaxExcluding: r4(l.unitPrice * l.discountPct / 100),
        discountUnitTaxIncluding: r4(l.unitPrice * l.discountPct / 100 * (1 + l.vatRate / 100)),
      })),
    };
  }

  async send(inv: OutInvoice) {
    let r: unknown;
    // Basit model yalnız düz TL satışını taşır; iade, tevkifat, istisna, ihracat, döviz, genel iskonto ve
    // gömülü fatura tasarımı (XSLT) UBL ile gider.
    if (inv.typeCode === "SATIS" && inv.profile !== "IHRACAT" && inv.currency === "TRY" && !inv.generalDiscount && !inv.totals.withholding && !inv.xslt) {
      r = await this.call("SendBasicInvoiceFromModel", { invoice: this.model(inv) }, 60_000);
    } else {
      const xml = Buffer.from(buildUbl(inv), "utf8");
      r = await this.call("SendDocument", { documentBytes: zipOne(`${inv.uuid}.xml`, xml).toString("base64"), systemTypeCodes: inv.kind, isDocumentNoAuto: true, ...(inv.kind === "EFATURA" && inv.receiverAlias ? { receiverTag: inv.receiverAlias } : {}) }, 60_000);
    }
    const invoiceNo = str(pick(r, "invoiceNo", "documentNo", "invoiceNumber", "id"));
    const uuid = str(pick(r, "ettn", "uuid", "documentUUID")) || inv.uuid;
    return { uuid, invoiceNo, status: null };
  }

  async status(uuid: string, _kind?: EinvKind, systemType?: "EIRSALIYE") {
    const r = await this.call("GetOutBoxDocumentStatusesWithUUIDs", { Uuids: [uuid], ...(systemType ? { systemType } : {}) });
    const rec = asArray(r)[0];
    if (!rec) return { state: "UNKNOWN" as const, text: "BirFatura bu ETTN'yi bulamadı" };
    const st = String(pick(rec, "status", "statusCode", "state") ?? "").toUpperCase();
    const desc = safeMsg(pick(rec, "statusDescription", "description", "message") ?? st);
    const state = st.includes("SUCCEED") || st.includes("SUCCESS") ? "OK" : /FAIL|ERROR|REJECT|\bRED\b/.test(st) ? "FAIL" : "WAIT";
    return { state: state as "OK" | "WAIT" | "FAIL", text: desc || st, invoiceNo: str(pick(rec, "documentNo", "invoiceNo")) };
  }

  private async fileFromBase64(v: unknown): Promise<Buffer> {
    const s = typeof v === "string" ? v : str(pick(v, "documentBytes", "content", "file", "data", "bytes"));
    if (!s) throw new EInvoiceError("BirFatura dosyayı göndermedi");
    const b = Buffer.from(s, "base64");
    return isZip(b) ? unzipFirst(b).data : b;
  }

  async download(uuid: string, kind: EinvKind | "EIRSALIYE", format: "pdf" | "xml", direction: "OUT" | "IN") {
    if (format === "pdf" && direction === "OUT") {
      const r = await this.call("GetPDFLinkByUUID", { uuids: [uuid], systemType: kind });
      const link = str(pick(asArray(r)[0], "pdfLink", "link", "url"));
      if (!link || !/^https:\/\//i.test(link)) throw new EInvoiceError("BirFatura PDF bağlantısı vermedi");
      // Bağlantı yalnız BirFatura'nın kendi sunucusundan indirilir (yanıttaki başka bir adrese gidilmez).
      const host = new URL(link).hostname, own = new URL(this.cfg.baseUrl).hostname;
      if (host !== own && !host.endsWith(".edonustur.com")) throw new EInvoiceError("BirFatura PDF bağlantısı beklenmeyen bir adrese gidiyor; indirilmedi");
      const res = await this.http(link, { method: "GET", timeoutMs: 30_000 });
      if (res.status !== 200 || res.bytes.subarray(0, 4).toString() !== "%PDF") throw new EInvoiceError("BirFatura PDF'i indirilemedi");
      return { bytes: res.bytes, contentType: "application/pdf", fileName: `${uuid}.pdf` };
    }
    const r = await this.call("DocumentDownloadByUUID", { documentUUID: uuid, inOutCode: direction, systemTypeCodes: kind, fileExtension: format.toUpperCase() });
    const bytes = await this.fileFromBase64(r);
    return { bytes, contentType: format === "pdf" ? "application/pdf" : "application/xml", fileName: `${uuid}.${format}` };
  }

  async answer(uuid: string, accept: boolean, reason: string | null) {
    await this.call("SendDocumentAnswer", { documentUUID: uuid, acceptOrRejectCode: accept ? "KABUL" : "RED", acceptOrRejectReason: reason ?? "", systemTypeCodes: "EFATURA" });
  }

  async listIncoming(from: Date, to: Date): Promise<IncomingDoc[]> {
    const r = await this.call("GetInBoxDocumentsWithDetail", { systemType: "EFATURA", startDateTime: from.toISOString(), endDateTime: to.toISOString(), documentType: "INVOICE", readUnReadStatus: "ALL", pageNumber: 0 }, 60_000);
    return asArray(r).map((x) => {
      const d = str(pick(x, "issueDate", "documentDate", "invoiceDate", "createDate"));
      return {
        uuid: str(pick(x, "uuid", "ettn", "documentUUID")) ?? "",
        invoiceNo: str(pick(x, "documentNo", "invoiceNo", "documentId")),
        senderVkn: str(pick(x, "senderKN", "senderVkn", "senderIdentifier", "kn")),
        senderName: str(pick(x, "senderName", "senderTitle", "title")),
        issueDate: d && !isNaN(Date.parse(d)) ? new Date(d) : null,
        profile: str(pick(x, "profileId", "profileID", "scenario")),
        typeCode: str(pick(x, "invoiceTypeCode", "documentTypeCode", "typeCode")),
        payable: num(pick(x, "payableAmount", "totalAmount", "amount")),
        status: str(pick(x, "status", "statusDescription")),
      };
    }).filter((x) => x.uuid);
  }
  // ───────── e-İrsaliye ─────────
  // DOĞRULANMADI: BirFatura'nın e-İrsaliyeyi aynı OutEBelgeV2 uçlarında systemTypeCodes "EIRSALIYE" ile kabul ettiği ve GetUserPK'nın
  // e-İrsaliye posta kutularını belge türüyle ayırdığı varsayıldı. Canlıya çıkmadan BirFatura test hesabıyla bir irsaliyeyle denenmeli.

  async lookupDespatchUser(vkn: string) {
    const r = await this.call("GetUserPK", { kn: vkn, documentType: "DESPATCHADVICE" });
    const list = asArray(r);
    const typeOf = (x: unknown) => (x && typeof x === "object" ? pick(x, "documentType", "type", "aliasType", "systemType") : undefined);
    const typed = list.filter((x) => typeOf(x) != null);
    // Belge türü yazılmadıysa (fatura ve irsaliye etiketleri karışık olabilir) karar verilmez: etiket elle girilmeli.
    if (list.length && !typed.length) throw new EInvoiceError("BirFatura e-İrsaliye posta kutusunu fatura kutusundan ayırmadı; alıcının e-İrsaliye etiketini irsaliyeye elle yazın");
    const pk = typed.filter((x) => /DESPATCH|IRSALIYE/i.test(String(typeOf(x))));
    const aliases = pk.map((x) => str(pick(x, "identifier", "alias", "pk"))).filter((x): x is string => !!x);
    const title = list.length ? str(pick(list[0], "title", "name", "unvan")) : null;
    return { isUser: aliases.length > 0, aliases, title };
  }

  async sendDespatch(d: OutDespatch) {
    const xml = Buffer.from(buildDespatchUbl(d), "utf8");
    const r = await this.call("SendDocument", { documentBytes: zipOne(`${d.uuid}.xml`, xml).toString("base64"), systemTypeCodes: "EIRSALIYE", isDocumentNoAuto: !d.id, receiverTag: d.receiverAlias }, 60_000);
    return { uuid: str(pick(r, "ettn", "uuid", "documentUUID")) || d.uuid, invoiceNo: str(pick(r, "despatchNo", "documentNo", "invoiceNo", "id")) || d.id, status: null };
  }

  async despatchStatus(uuid: string) {
    return this.status(uuid, undefined, "EIRSALIYE");
  }

  async downloadDespatch(uuid: string, format: "pdf" | "xml") {
    return this.download(uuid, "EIRSALIYE", format, "OUT");
  }
}

export { trDateTime };
