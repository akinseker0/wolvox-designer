// EDM Bilişim "EFaturaEDM" SOAP 1.1 sağlayıcısı. SOAP paketi eklememek için zarflar elle yazılır.
// Akış: Login → SESSION_ID (her istekte REQUEST_HEADER içinde), CheckUser (mükellef + PK etiketi), SendInvoice (UBL base64,
// e-Arşivde EARCHIVE=true), GetInvoiceStatus, GetInvoice (PDF/XML), SendInvoiceResponseWithServerSign (KABUL/RED), CheckCounter.
// Kaynak: docs.edmbilisim.com.tr örnek zarfları ve [2026-12-29] EDM test servisinin WSDL'i (e-Fatura ve e-İrsaliye):
// SOAPAction öneksiz, işlem adı + "Request" (LoginRequest, CheckCounterRequest, SendInvoiceRequest, SendDespatchRequest…).
// Eski "http://tempuri.org/EFaturaEDMPort/Login" biçimini EDM "ContractFilter mismatch" diye reddetti.
// WSDL ile karşılaştırıldı: REQUEST_HEADER, LoginRequest, SendInvoiceRequest (REQUEST_HEADER, SENDER, RECEIVER, INVOICE; SENDER
// isteğe bağlı) ve INVOICE/HEADER öğe sıraları; alt öğeler adsız alanda (xmlns=""). DOĞRULANMADI: GetInvoiceRequest, CheckUserRequest,
// GetInvoiceStatusRequest ve SendInvoiceResponseWithServerSignRequest'in iç öğeleri (WSDL kopyasında kesik kaldı).
import { randomUUID } from "node:crypto";
import { EInvoiceError, safeMsg, type DespatchProvider, type EInvoiceProvider, type EinvKind, type Http, type IncomingDoc, type OutInvoice } from "./types";
import { buildDespatchUbl, type OutDespatch } from "./despatch";
import { buildUbl, trDateTime } from "./ubl";
import { blocks, esc, text } from "./xml";
import { einvStatusTr } from "./statusText";

export type EdmConfig = { url: string; username: string; password: string; senderAlias: string; companyVkn: string };

export const EDM_TEST = "https://test.edmbilisim.com.tr/EFaturaEDM21ea/EFaturaEDM.svc";
export const EDM_LIVE = "https://portal2.edmbilisim.com.tr/EFaturaEDM/EFaturaEDM.svc";
// e-İrsaliye ayrı servis (Wolvox'un kendi EDM bağlantısındaki adresler: .../EFaturaEDM/EIrsaliyeEDM.svc, port adı EIrsaliyeEDMPort).
// Test adresi ve SOAPAction biçimi (SendDespatchRequest…) EDM'nin test servisindeki WSDL'den, 2026-12-29.
export const EDM_DESPATCH_LIVE = "https://portal2.edmbilisim.com.tr/EFaturaEDM/EIrsaliyeEDM.svc";
export const EDM_DESPATCH_TEST = "https://test.edmbilisim.com.tr/EFaturaEDM21ea/EIrsaliyeEDM.svc";

// Oturum yaklaşık 20 dk geçerli; 15 dk saklanır. Anahtar adres + kullanıcı adı (şifre tutulmaz).
const sessions = new Map<string, { id: string; until: number }>();

const nowTr = () => { const t = trDateTime(new Date()); return `${t.date}T${t.time}+03:00`; };

/** [2026-12-30] Etiket "urn:mail:..." olmalı (EDM belgesi: FROM / TO "urn:mail: ile başlamalı"). Boşluk atılır, önek yoksa eklenir. */
export function aliasOf(v: string | null | undefined): string {
  const x = String(v ?? "").replace(/\s+/g, "");
  if (!x) return "";
  return /^urn:mail:/i.test(x) ? `urn:mail:${x.slice(9)}` : x.includes("@") ? `urn:mail:${x}` : x;
}

/** [2026-12-30] EDM durum tablosu (docs.edmbilisim.com.tr: EFatura / Eİrsaliye Durumları).
 *  OK: GİB'e / alıcıya ulaştı (SEND - SUCCEED, ACCEPTED, PARTIALACCEPTED, SEND - WAIT_APPLICATION_RESPONSE: alıcı yanıtı bekleniyor).
 *  FAIL: düzeltip yeniden gönderilebilir (PACKAGE - FAIL, SEND - FAILED). Kesin olumsuz sonuç (REJECTED / CANCELLED - SUCCEED)
 *  FAIL ve final: aynı belge yeniden gönderilmez. Diğerleri (PROCESSING, WAIT_GIB_RESPONSE, UNKNOWN - UNKNOWN) WAIT.
 *  Ekran metni STATUS'tan (Türkçe); açıklama yalnız hatada eklenir (başarılı görünmesin). */
export function edmState(status: string | null | undefined, desc: string | null | undefined): { state: "OK" | "WAIT" | "FAIL"; text: string; final?: boolean } {
  const st = (status ?? "").replace(/\s+/g, "").toUpperCase();
  const tr = einvStatusTr((status ?? "").trim() || st);
  const d = safeMsg(desc ?? "", 200);
  const withDesc = (t: string) => (d && d !== "-" && !/^(SUCCEED|SUCCESS|PROCESSING|FAIL(ED)?)$/i.test(d) ? `${t} · ${einvStatusTr(d)}` : t);
  if (/^(REJECTED|CANCELL?ED)-/.test(st)) return { state: "FAIL", text: withDesc(tr), final: true };
  if (/FAIL|ERROR/.test(st)) return { state: "FAIL", text: withDesc(tr) };
  if (/SUCCEED|SUCCESS|WAIT_APPLICATION_RESPONSE/.test(st)) return { state: "OK", text: tr };
  return { state: "WAIT", text: tr || "Bilinmiyor" };
}

export class EdmProvider implements EInvoiceProvider, DespatchProvider {
  readonly key = "EDM" as const;
  readonly label = "EDM Bilişim";
  constructor(private cfg: EdmConfig, private http: Http) { this.cfg = { ...cfg, senderAlias: aliasOf(cfg.senderAlias) }; }

  private get sessKey() { return `${this.cfg.url}|${this.cfg.username}`; }

  private header(sessionId: string) {
    return `<REQUEST_HEADER xmlns=""><SESSION_ID>${esc(sessionId)}</SESSION_ID><CLIENT_TXN_ID>${randomUUID()}</CLIENT_TXN_ID><ACTION_DATE>${nowTr()}</ACTION_DATE><REASON>Sonka</REASON><APPLICATION_NAME>Sonka</APPLICATION_NAME><HOSTNAME>sonka</HOSTNAME><CHANNEL_NAME>SONKA</CHANNEL_NAME><COMPRESSED>N</COMPRESSED></REQUEST_HEADER>`;
  }

  private envelope(op: string, inner: string) {
    return `<?xml version="1.0" encoding="utf-8"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema"><${op}Request xmlns="http://tempuri.org/">${inner}</${op}Request></s:Body></s:Envelope>`;
  }

  /** SOAPAction başlığı: EDM'nin WSDL'indeki gibi öneksiz "İşlemRequest" (e-Fatura ve e-İrsaliye servisinde aynı). */
  private action(op: string) {
    return `${op}Request`;
  }

  /** Tek SOAP çağrısı; hata (Fault) yanıtını okunur mesaja çevirir. */
  private async raw(op: string, inner: string, timeoutMs = 30_000): Promise<string> {
    if (!this.cfg.url) throw new EInvoiceError("EDM servis adresi girilmemiş");
    const res = await this.http(this.cfg.url, {
      method: "POST",
      headers: { "Content-Type": "text/xml; charset=utf-8", SOAPAction: `"${this.action(op)}"` },
      body: this.envelope(op, inner),
      timeoutMs,
    });
    const xml = res.text;
    if (blocks(xml, "Fault").length || res.status >= 400) {
      const short = text(xml, "ERROR_SHORT_DES"), long = text(xml, "ERROR_LONG_DES"), fs = text(xml, "faultstring");
      const msg = safeMsg(short || long || fs || `HTTP ${res.status}`);
      const err = new EInvoiceError(`EDM: ${msg}`, res.status >= 500 && !short);
      // [2026-12-29] EDM düşen oturum için "The caller was not authenticated by the service" diyor (aynı hesapla başka giriş önceki oturumu düşürür)
      // [2026-12-29] Yalnız kısa hata metni ve SOAP hata metnine bakılır: EDM ayrıntıya her hatada "Session ID" yazıyor,
      // "Fatura bulunamadı" düşen oturum sanılıp yeniden giriş ve ikinci gönderim yapılıyordu.
      const head = `${short} ${fs}`;
      // [2026-12-30] EDM hata kodları (docs.edmbilisim.com.tr ws-error-codes): oturum düştü 10011 "Aktif Session bulunamadi",
      // etiket değişti 11006 / 11075 "oturumu kapatıp tekrar giriş yapın". "oturum açtığınız firma…" (11019-11027) veri hatasıdır:
      // yeniden giriş yapılıp aynı belge bir daha gönderilmez.
      (err as EInvoiceError & { session?: boolean }).session = /10011|aktif session|session bulunamad|oturumu kapat|tekrar giriş|oturum sağlanamad|oturum (süresi|sona|geçersiz)|invalid session|not authenticated/i.test(head) && !/oturum açtığınız/i.test(head);
      throw err;
    }
    if (!xml.includes("Envelope")) throw new EInvoiceError(`EDM beklenmeyen yanıt verdi (HTTP ${res.status})`, true);
    return xml;
  }

  private async login(): Promise<string> {
    const { username, password } = this.cfg;
    if (!username || !password) throw new EInvoiceError("EDM kullanıcı adı ve şifre girilmemiş");
    const xml = await this.raw("Login", `${this.header("0")}<USER_NAME xmlns="">${esc(username)}</USER_NAME><PASSWORD xmlns="">${esc(password)}</PASSWORD>`);
    const id = text(xml, "SESSION_ID");
    if (!id) throw new EInvoiceError("EDM oturum açmadı");
    sessions.set(this.sessKey, { id, until: Date.now() + 15 * 60_000 });
    return id;
  }

  /** Oturumlu çağrı: oturum düşmüşse bir kez yeniden girer. */
  private async call(op: string, body: string, timeoutMs?: number): Promise<string> {
    const s = sessions.get(this.sessKey);
    const sid = s && s.until > Date.now() ? s.id : await this.login();
    try {
      return await this.raw(op, this.header(sid) + body, timeoutMs);
    } catch (e) {
      if (!(e as { session?: boolean }).session) throw e;
      sessions.delete(this.sessKey);
      return this.raw(op, this.header(await this.login()) + body, timeoutMs);
    }
  }

  async creditsLeft() {
    const xml = await this.call("CheckCounter", "");
    const v = text(xml, "COUNTER_LEFT");
    return v && !isNaN(Number(v)) ? Number(v) : null;
  }

  async testConnection() {
    sessions.delete(this.sessKey);
    await this.login();
    let credits: number | null = null;
    try { credits = await this.creditsLeft(); } catch { /* kontör sorgusu açık olmayabilir */ }
    return { message: "EDM hesabına bağlanıldı", credits };
  }

  async lookupTaxpayer(vkn: string) {
    const xml = await this.call("CheckUser", `<USER xmlns=""><IDENTIFIER>${esc(vkn)}</IDENTIFIER></USER>`);
    const users = blocks(xml, "USER").map((b) => ({ alias: text(b.inner, "ALIAS"), unit: text(b.inner, "UNIT"), title: text(b.inner, "TITLE"), docType: text(b.inner, "DOCUMENTTYPE") }));
    const pk = users.filter((u) => u.alias && (u.unit ? u.unit.toUpperCase() === "PK" : /pk@/i.test(u.alias)) && (!u.docType || /INVOICE/i.test(u.docType)));
    return { isTaxpayer: pk.length > 0, aliases: [...new Set(pk.map((u) => u.alias!))], title: users[0]?.title ?? null };
  }

  async send(inv: OutInvoice) {
    const earsiv = inv.kind === "EARSIV";
    if (!earsiv && !this.cfg.senderAlias) throw new EInvoiceError("e-Fatura için gönderici birim etiketi (GB) girilmemiş");
    if (!earsiv && !inv.receiverAlias) throw new EInvoiceError("Alıcının e-Fatura posta kutusu etiketi bulunamadı");
    const content = Buffer.from(buildUbl(inv), "utf8").toString("base64");
    const head = `<HEADER><SENDER>${esc(this.cfg.companyVkn)}</SENDER><RECEIVER>${esc(inv.customer.vknTckn)}</RECEIVER>`
      + (this.cfg.senderAlias ? `<FROM>${esc(this.cfg.senderAlias)}</FROM>` : "")
      + (!earsiv ? `<TO>${esc(aliasOf(inv.receiverAlias))}</TO>` : "")
      + `<INTERNETSALES>${!!inv.internet}</INTERNETSALES><EARCHIVE>${earsiv}</EARCHIVE><EARCHIVE_REPORT_SENDDATE>0001-01-01</EARCHIVE_REPORT_SENDDATE><CANCEL_EARCHIVE_REPORT_SENDDATE>0001-01-01</CANCEL_EARCHIVE_REPORT_SENDDATE></HEADER>`;
    const receiver = earsiv ? "" : `<RECEIVER xmlns="" vkn="${esc(inv.customer.vknTckn)}" alias="${esc(aliasOf(inv.receiverAlias))}"/>`;
    const xml = await this.call("SendInvoice", `${receiver}<INVOICE xmlns="" TRXID="0" UUID="${esc(inv.uuid)}"${inv.id ? ` ID="${esc(inv.id)}"` : ""}>${head}<CONTENT>${content}</CONTENT></INVOICE>`, 60_000);
    const b = blocks(xml, "INVOICE")[0];
    return { uuid: b?.attrs.UUID || inv.uuid, invoiceNo: b?.attrs.ID || inv.id, status: b ? einvStatusTr(text(b.inner, "STATUS")) : null };
  }

  /** [2026-12-29] EDM olmayan belge için durum sorgusunda hata ("Fatura bulunamadı") döner: bu "yok" demektir.
   *  Ağ, oturum ya da başka hata fırlatılır (yok sayılmaz; yoksa aynı fatura iki kez gidebilir). */
  private async statusCall(op: string, body: string): Promise<string | null> {
    try { return await this.call(op, body); } catch (e) {
      const s = e as EInvoiceError & { session?: boolean };
      // yalnız belge yok hataları (11017 "{Fatura, İrsaliye} bulunamadı", 11037, 11053); "firma / kullanıcı bulunamadı" hesap hatasıdır
      if (s instanceof EInvoiceError && !s.session && /(fatura|irsaliye|belge|kayıt|kayit)\S*\s+(kaydı\s+)?bulunamad|irsaliyeler bulunamad|bulunmamaktad|no record/i.test(s.message) && !/firma|kullanıcı|kullanici|hesap/i.test(s.message)) return null;
      throw e;
    }
  }

  async status(uuid: string) {
    const xml = await this.statusCall("GetInvoiceStatus", `<INVOICE xmlns="" TRXID="0" UUID="${esc(uuid)}"/>`);
    if (xml == null) return { state: "UNKNOWN" as const, text: "EDM bu ETTN'yi bulamadı" };
    const b = blocks(xml, "INVOICE_STATUS")[0];
    if (!b) return { state: "UNKNOWN" as const, text: "EDM bu ETTN'yi bulamadı" };
    return { ...edmState(text(b.inner, "STATUS"), text(b.inner, "STATUS_DESCRIPTION")), invoiceNo: b.attrs.ID || null };
  }

  async download(uuid: string, _kind: EinvKind, format: "pdf" | "xml", direction: "OUT" | "IN") {
    const xml = await this.call("GetInvoice", `<INVOICE_SEARCH_KEY xmlns=""><UUID>${esc(uuid)}</UUID><DIRECTION>${direction}</DIRECTION></INVOICE_SEARCH_KEY><HEADER_ONLY xmlns="">N</HEADER_ONLY><INVOICE_CONTENT_TYPE xmlns="">${format.toUpperCase()}</INVOICE_CONTENT_TYPE>`, 60_000);
    const inv = blocks(xml, "INVOICE")[0];
    const c = inv ? text(inv.inner, "CONTENT") : null;
    if (!c) throw new EInvoiceError("EDM dosyayı göndermedi");
    const bytes = Buffer.from(c.replace(/\s+/g, ""), "base64");
    return { bytes, contentType: format === "pdf" ? "application/pdf" : "application/xml", fileName: `${inv?.attrs.ID || uuid}.${format}` };
  }

  async answer(uuid: string, accept: boolean, reason: string | null, invoiceNo?: string | null) {
    await this.call("SendInvoiceResponseWithServerSign", `<STATUS xmlns="">${accept ? "KABUL" : "RED"}</STATUS><INVOICE xmlns="" TRXID="0" UUID="${esc(uuid)}"${invoiceNo ? ` ID="${esc(invoiceNo)}"` : ""}/>${reason ? `<DESCRIPTION xmlns="">${esc(reason)}</DESCRIPTION>` : ""}<CREATERETURNINVOICE xmlns="">false</CREATERETURNINVOICE>`);
  }

  async listIncoming(from: Date, to: Date): Promise<IncomingDoc[]> {
    const f = trDateTime(from), t = trDateTime(to);
    const xml = await this.call("GetInvoice", `<INVOICE_SEARCH_KEY xmlns=""><READ_INCLUDED>true</READ_INCLUDED><DIRECTION>IN</DIRECTION><CR_START_DATE>${f.date}T00:00:00+03:00</CR_START_DATE><CR_END_DATE>${t.date}T23:59:59+03:00</CR_END_DATE><ISARCHIVED>false</ISARCHIVED></INVOICE_SEARCH_KEY><HEADER_ONLY xmlns="">Y</HEADER_ONLY><INVOICE_CONTENT_TYPE xmlns="">XML</INVOICE_CONTENT_TYPE>`, 60_000);
    return blocks(xml, "INVOICE").map((b) => {
      const h = blocks(b.inner, "HEADER")[0]?.inner ?? "";
      const d = text(h, "ISSUE_DATE");
      const amt = text(h, "PAYABLE_AMOUNT");
      return {
        uuid: b.attrs.UUID ?? "",
        invoiceNo: b.attrs.ID || null,
        senderVkn: text(h, "SENDER"),
        senderName: text(h, "SUPPLIER"),
        issueDate: d && !isNaN(Date.parse(d)) ? new Date(d) : null,
        profile: text(h, "PROFILEID"),
        typeCode: text(h, "INVOICE_TYPE"),
        payable: amt && !isNaN(Number(amt)) ? Number(amt) : null,
        status: text(h, "STATUS"),
      };
    }).filter((x) => x.uuid);
  }
  // ───────── e-İrsaliye (EIrsaliyeEDM servisi; bu sınıf o servisin adresiyle kurulur) ─────────
  // İstek biçimi e-Fatura servisindekinin karşılığı (Wolvox'taki EIrsaliyeServis_EDM tipleri: DESPATCH, HEADER, CONTENT,
  // DESPATCH_SEARCH_KEY, DESPATCH_STATUS; işlemler SendDespatch, GetDespatchStatus, GetDespatch, CheckUser). [2026-12-29] Öğe adları
  // ve sıraları EDM'nin e-İrsaliye WSDL'iyle karşılaştırıldı (SendDespatchRequest: SENDER, RECEIVER, DESPATCH; GetDespatchRequest:
  // DESPATCH_SEARCH_KEY, HEADER_ONLY, DESPATCH_CONTENT_TYPE). DOĞRULANMADI: gerçek hesapla gönderim; canlıya çıkmadan test hesabıyla denenmeli.

  async lookupDespatchUser(vkn: string) {
    const xml = await this.call("CheckUser", `<USER xmlns=""><IDENTIFIER>${esc(vkn)}</IDENTIFIER></USER>`);
    const users = blocks(xml, "USER").map((b) => ({ alias: text(b.inner, "ALIAS"), unit: text(b.inner, "UNIT"), title: text(b.inner, "TITLE"), docType: text(b.inner, "DOCUMENTTYPE") }));
    const pk = users.filter((u) => u.alias && (u.unit ? u.unit.toUpperCase() === "PK" : /pk@/i.test(u.alias)) && (!u.docType || /DESPATCH|IRSALIYE/i.test(u.docType)));
    return { isUser: pk.length > 0, aliases: [...new Set(pk.map((u) => u.alias!))], title: users[0]?.title ?? null };
  }

  async sendDespatch(d: OutDespatch) {
    if (!this.cfg.senderAlias) throw new EInvoiceError("e-İrsaliye için gönderici birim etiketi (GB) girilmemiş");
    const content = Buffer.from(buildDespatchUbl(d), "utf8").toString("base64");
    const head = `<HEADER><SENDER>${esc(this.cfg.companyVkn)}</SENDER><RECEIVER>${esc(d.customer.vknTckn)}</RECEIVER><FROM>${esc(this.cfg.senderAlias)}</FROM><TO>${esc(aliasOf(d.receiverAlias))}</TO></HEADER>`;
    const xml = await this.call("SendDespatch", `<RECEIVER xmlns="" vkn="${esc(d.customer.vknTckn)}" alias="${esc(aliasOf(d.receiverAlias))}"/><DESPATCH xmlns="" TRXID="0" UUID="${esc(d.uuid)}"${d.id ? ` ID="${esc(d.id)}"` : ""}>${head}<CONTENT>${content}</CONTENT></DESPATCH>`, 60_000);
    const b = blocks(xml, "DESPATCH")[0];
    return { uuid: b?.attrs.UUID || d.uuid, invoiceNo: b?.attrs.ID || d.id, status: b ? einvStatusTr(text(b.inner, "STATUS")) : null };
  }

  async despatchStatus(uuid: string) {
    const xml = await this.statusCall("GetDespatchStatus", `<DESPATCH xmlns="" TRXID="0" UUID="${esc(uuid)}"/>`);
    if (xml == null) return { state: "UNKNOWN" as const, text: "EDM bu ETTN'yi bulamadı" };
    const b = blocks(xml, "DESPATCH_STATUS")[0];
    if (!b) return { state: "UNKNOWN" as const, text: "EDM bu ETTN'yi bulamadı" };
    return { ...edmState(text(b.inner, "STATUS"), text(b.inner, "STATUS_DESCRIPTION")), invoiceNo: b.attrs.ID || null };
  }

  async downloadDespatch(uuid: string, format: "pdf" | "xml") {
    const xml = await this.call("GetDespatch", `<DESPATCH_SEARCH_KEY xmlns=""><UUID>${esc(uuid)}</UUID><DIRECTION>OUT</DIRECTION></DESPATCH_SEARCH_KEY><HEADER_ONLY xmlns="">N</HEADER_ONLY><DESPATCH_CONTENT_TYPE xmlns="">${format.toUpperCase()}</DESPATCH_CONTENT_TYPE>`, 60_000);
    const d = blocks(xml, "DESPATCH")[0];
    const c = d ? text(d.inner, "CONTENT") : null;
    if (!c) throw new EInvoiceError("EDM dosyayı göndermedi");
    return { bytes: Buffer.from(c.replace(/\s+/g, ""), "base64"), contentType: format === "pdf" ? "application/pdf" : "application/xml", fileName: `${d?.attrs.ID || uuid}.${format}` };
  }
}
