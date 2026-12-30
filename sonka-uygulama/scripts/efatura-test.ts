// e-Fatura sağlayıcılarının sahte yanıtlarla testi. Gerçek BirFatura / EDM adresine istek gitmez.
// Çalıştırma: npx tsx scripts/efatura-test.ts
import assert from "node:assert/strict";
import { edmIstekHatalari } from "./edmKural";
import { buildOut, splitAddress } from "../lib/einvoice/build";
import { buildUbl } from "../lib/einvoice/ubl";
import { zipOne, unzipFirst, isZip } from "../lib/einvoice/zip";
import { BirFaturaProvider } from "../lib/einvoice/birfatura";
import { EdmProvider, edmState, aliasOf } from "../lib/einvoice/edm";
import { uniqueTestNo, isDuplicateNo } from "../lib/einvoice/testNo";
import { einvStatusTr } from "../lib/einvoice/statusText";
import { EInvoiceError, type Http } from "../lib/einvoice/types";
import { blocks, text } from "../lib/einvoice/xml";
import { parseIncomingUbl } from "../lib/einvoice/parseIncoming";
import { buildXslt } from "../lib/einvoice/xslt";
import { DEFAULT_DESIGN, tutarYaziyla, sayiYaziyla, parseDesign } from "../lib/invoiceDesign";

const supplier = { vknTckn: "1234567890", name: "Örnek Teknik Servis Ltd. Şti.", taxOffice: "Kadıköy", street: "Deneme Sok.", buildingNo: "5", district: "Kadıköy", city: "İstanbul", email: "info@ornek.test" };
const base = {
  uuid: "11111111-2222-3333-4444-555555555555", id: "EFT2026000000001", issueDate: new Date("2026-12-12T09:30:00Z"),
  kind: "EFATURA" as const, scenario: "TEMEL" as const, type: "SATIS" as const, supplier,
  customer: { vknTckn: "9876543210", name: "Alıcı A.Ş. & Ortakları", taxOffice: "Beşiktaş", ...splitAddress("Levent Mah. No 3, Beşiktaş / İstanbul") },
  senderAlias: "urn:mail:defaultgb@ornek.test", receiverAlias: "urn:mail:defaultpk@alici.test",
  lines: [
    { name: "Kombi bakımı", quantity: 1, unitPrice: 1000, vatRate: 20, discountPct: 10, unitCode: "C62", unitName: "Adet" },
    { name: "Conta <özel>", quantity: 2.5, unitPrice: 40, vatRate: 0, discountPct: 0 },
  ],
  notes: ["Deneme"], docNo: "SF00012",
};

let passed = 0;
const t = async (name: string, fn: () => unknown) => { await fn(); passed++; console.log("✓", name); };

async function main() {
  await t("adres ayrıştırma", () => {
    assert.deepEqual(splitAddress("Levent Mah. No 3, Beşiktaş / İstanbul"), { street: "Levent Mah. No 3", district: "Beşiktaş", city: "İstanbul" });
    assert.equal(splitAddress("").city, null);
  });

  const out = buildOut(base);
  await t("tutarlar ekran hesabıyla aynı", () => {
    assert.equal(out.lines[0].net, 900); assert.equal(out.lines[0].discount, 100); assert.equal(out.lines[0].vat, 180);
    assert.equal(out.lines[1].net, 100); assert.equal(out.lines[1].vat, 0); assert.equal(out.lines[1].exemptionCode, "351");
    assert.equal(out.totals.lineExtension, 1000); assert.equal(out.totals.vat, 180); assert.equal(out.totals.payable, 1180);
    assert.equal(out.profile, "TEMEL"); assert.deepEqual(out.taxes.map((x) => x.rate), [0, 20]);
  });

  await t("UBL-TR: temel alanlar, kaçış, indirim, istisna", () => {
    const x = buildUbl(out);
    assert.match(x, /<cbc:CustomizationID>TR1\.2<\/cbc:CustomizationID>/);
    assert.match(x, /<cbc:ProfileID>TEMELFATURA<\/cbc:ProfileID><cbc:ID>EFT2026000000001<\/cbc:ID>/);
    assert.match(x, /<cbc:IssueDate>2026-12-12<\/cbc:IssueDate><cbc:IssueTime>12:30:00<\/cbc:IssueTime>/);
    assert.match(x, /Alıcı A\.Ş\. &amp; Ortakları/);
    assert.match(x, /Conta &lt;özel&gt;/);
    assert.match(x, /<cbc:MultiplierFactorNumeric>0\.1<\/cbc:MultiplierFactorNumeric><cbc:Amount currencyID="TRY">100\.00<\/cbc:Amount><cbc:BaseAmount currencyID="TRY">1000\.00/);
    assert.match(x, /<cbc:TaxExemptionReasonCode>351<\/cbc:TaxExemptionReasonCode>/);
    assert.match(x, /<cbc:PayableAmount currencyID="TRY">1180\.00<\/cbc:PayableAmount>/);
    assert.match(x, /<cbc:InvoicedQuantity unitCode="C62">2\.5<\/cbc:InvoicedQuantity>/);
    assert.ok(!x.includes("BillingReference"));
    assert.equal(text(x, "LineCountNumeric"), "2");
  });

  await t("UBL-TR: e-Arşiv, TCKN'li kişi, iade referansı", () => {
    const o = buildOut({ ...base, kind: "EARSIV", type: "IADE", id: null, customer: { vknTckn: "", name: "Ayşe Yılmaz Demir" }, ref: { id: "ARS2026000000007", date: new Date("2026-12-01T10:00:00Z") } });
    const x = buildUbl(o);
    assert.equal(o.customer.vknTckn, "11111111111");
    assert.equal(o.receiverAlias, null);
    assert.match(x, /<cbc:ProfileID>EARSIVFATURA<\/cbc:ProfileID>/);
    assert.match(x, /<cbc:InvoiceTypeCode>IADE<\/cbc:InvoiceTypeCode>/);
    assert.match(x, /<cac:BillingReference><cac:InvoiceDocumentReference><cbc:ID>ARS2026000000007<\/cbc:ID><cbc:IssueDate>2026-12-01<\/cbc:IssueDate>/);
    assert.match(x, /<cbc:ID schemeID="TCKN">11111111111<\/cbc:ID>/);
    assert.match(x, /<cbc:FirstName>Ayşe Yılmaz<\/cbc:FirstName><cbc:FamilyName>Demir<\/cbc:FamilyName>/);
  });

  await t("ZIP yaz / oku", () => {
    const z = zipOne("a.xml", Buffer.from("<x>çğü</x>"));
    assert.ok(isZip(z));
    const u = unzipFirst(z);
    assert.equal(u.name, "a.xml"); assert.equal(u.data.toString(), "<x>çğü</x>");
  });

  // ───────── BirFatura ─────────
  const bfCalls: { url: string; headers: Record<string, string>; body: unknown }[] = [];
  const bfHttp: Http = async (url, init) => {
    if (init.method === "GET") return { status: 200, bytes: Buffer.from("%PDF-1.4 sahte"), text: "" };
    const body = JSON.parse(init.body ?? "{}");
    bfCalls.push({ url, headers: init.headers ?? {}, body });
    const ep = url.split("/").pop();
    const ok = (Result: unknown) => { const s = JSON.stringify({ Success: true, Message: "", Code: 0, Result }); return { status: 200, text: s, bytes: Buffer.from(s) }; };
    if (ep === "GetUserPK") return ok(body.kn === "9876543210" ? [{ identifier: "urn:mail:defaultpk@alici.test", firstCreationTime: "2020-01-01" }] : []);
    if (ep === "SendBasicInvoiceFromModel") return ok({ invoiceNo: "BRF2026000000005", pdfLink: "x" });
    if (ep === "SendDocument") return ok({ invoiceNo: "BRF2026000000006" });
    if (ep === "GetNumberOfCredits") return ok(250);
    if (ep === "GetOutBoxDocumentStatusesWithUUIDs") return ok([{ Status: "SUCCEED", DocumentNo: "BRF2026000000005" }]);
    if (ep === "GetPDFLinkByUUID") return ok([{ pdfLink: "https://uygulama.edonustur.com/pdf/abc" }]);
    if (ep === "DocumentDownloadByUUID") return ok(zipOne("f.xml", Buffer.from("<Invoice/>")).toString("base64"));
    if (ep === "SendDocumentAnswer") return ok(true);
    if (ep === "GetInBoxDocumentsWithDetail") return ok({ objects: [{ UUID: "in-1", DocumentNo: "ABC2026000000001", SenderKN: "1111111111", SenderName: "Tedarikçi", PayableAmount: "118.5" }] });
    const s = JSON.stringify({ Success: false, Message: "Geçersiz istek", Code: 99 });
    return { status: 200, text: s, bytes: Buffer.from(s) };
  };
  const bf = new BirFaturaProvider({ baseUrl: "https://bf.sahte.test/", apiKey: "AK", secretKey: "SK", integrationKey: "IK", companyVkn: "1234567890" }, bfHttp);

  await t("BirFatura: bağlantı testi ve kontör", async () => {
    const r = await bf.testConnection();
    assert.equal(r.credits, 250);
    const c = bfCalls.at(-1)!;
    assert.equal(c.url, "https://bf.sahte.test/api/OutEBelgeV2/GetNumberOfCredits");
    assert.equal(c.headers["X-Api-Key"], "AK"); assert.equal(c.headers["X-Secret-Key"], "SK"); assert.equal(c.headers["X-Integration-Key"], "IK");
  });
  await t("BirFatura: mükellef sorgusu", async () => {
    assert.deepEqual(await bf.lookupTaxpayer("9876543210"), { isTaxpayer: true, aliases: ["urn:mail:defaultpk@alici.test"], title: null });
    assert.equal((await bf.lookupTaxpayer("12345678901")).isTaxpayer, false);
  });
  await t("BirFatura: satış modelle gider", async () => {
    const r = await bf.send(out);
    assert.equal(r.invoiceNo, "BRF2026000000005"); assert.equal(r.uuid, base.uuid);
    const b = bfCalls.at(-1)!.body as { invoice: Record<string, unknown> };
    assert.equal(b.invoice.ettn, base.uuid); assert.equal(b.invoice.receiverTag, "urn:mail:defaultpk@alici.test"); assert.equal(b.invoice.taxNo, "9876543210");
    assert.equal((b.invoice.orderDetails as unknown[]).length, 2); assert.equal(b.invoice.totalPaidTaxIncluding, 1180);
    assert.equal("paymentType" in b.invoice, false);
    const [d0, d1] = b.invoice.orderDetails as Record<string, unknown>[];
    assert.equal(d0.discountIsPercentUnit, 1); assert.equal(d0.discountRateUnit, 10);
    assert.equal(d0.discountUnitTaxExcluding, 100); assert.equal(d0.discountUnitTaxIncluding, 120); assert.equal(d0.barcode, "");
    assert.equal(d1.discountIsPercentUnit, 1); assert.equal(d1.discountRateUnit, 0); assert.equal(d1.discountUnitTaxExcluding, 0);
  });
  await t("BirFatura: iade UBL olarak zip içinde gider", async () => {
    const o = buildOut({ ...base, type: "IADE", ref: { id: "X", date: new Date() } });
    const r = await bf.send(o);
    assert.equal(r.invoiceNo, "BRF2026000000006");
    const b = bfCalls.at(-1)!.body as { documentBytes: string; systemTypeCodes: string };
    assert.equal(b.systemTypeCodes, "EFATURA");
    assert.match(unzipFirst(Buffer.from(b.documentBytes, "base64")).data.toString(), /<cbc:InvoiceTypeCode>IADE/);
  });
  await t("BirFatura: durum, PDF, XML, yanıt, gelen", async () => {
    assert.equal((await bf.status(base.uuid)).state, "OK");
    assert.equal((await bf.download(base.uuid, "EFATURA", "pdf", "OUT")).contentType, "application/pdf");
    assert.equal((await bf.download(base.uuid, "EFATURA", "xml", "OUT")).bytes.toString(), "<Invoice/>");
    await bf.answer("in-1", false, "Tutar hatalı");
    assert.deepEqual(bfCalls.at(-1)!.body, { documentUUID: "in-1", acceptOrRejectCode: "RED", acceptOrRejectReason: "Tutar hatalı", systemTypeCodes: "EFATURA" });
    const inc = await bf.listIncoming(new Date(), new Date());
    assert.equal(inc[0].invoiceNo, "ABC2026000000001"); assert.equal(inc[0].payable, 118.5); assert.equal(inc[0].senderVkn, "1111111111");
  });
  await t("BirFatura: hata zarfı okunur mesaja döner", async () => {
    await assert.rejects(() => bf.download("x", "EARSIV", "pdf", "IN").then(() => { throw new Error("olmamalı"); }).catch((e) => { throw e; }), (e) => e instanceof Error);
    const bad = new BirFaturaProvider({ baseUrl: "https://x.test", apiKey: "A", secretKey: "S", integrationKey: "", companyVkn: "1" }, async () => ({ status: 401, text: "", bytes: Buffer.alloc(0) }));
    await assert.rejects(() => bad.testConnection(), (e) => e instanceof EInvoiceError && /yetki/.test(e.message) && !e.message.includes("S"));
    const env = new BirFaturaProvider({ baseUrl: "https://x.test", apiKey: "A", secretKey: "S", integrationKey: "", companyVkn: "1" }, async () => { const s = JSON.stringify({ Success: false, Message: "Kontör yetersiz", Code: 12 }); return { status: 200, text: s, bytes: Buffer.from(s) }; });
    await assert.rejects(() => env.send(out), (e) => e instanceof EInvoiceError && e.message === "BirFatura: Kontör yetersiz (kod 12)");
    const noKey = new BirFaturaProvider({ baseUrl: "https://x.test", apiKey: "", secretKey: "", integrationKey: "", companyVkn: "1" }, bfHttp);
    await assert.rejects(() => noKey.creditsLeft(), /anahtar/);
  });

  // ───────── EDM ─────────
  const edmCalls: { action: string; body: string }[] = [];
  let logins = 0, expireOnce = true;
  const env = (inner: string) => `<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body>${inner}</s:Body></s:Envelope>`;
  const fault = (short: string) => env(`<s:Fault><faultcode>s:Client</faultcode><faultstring xml:lang="tr-TR">Hata</faultstring><detail><REQUEST_ERROR xmlns="http://schemas.i2i.com/ei/entity"><ERROR_CODE>0</ERROR_CODE><ERROR_SHORT_DES>${short}</ERROR_SHORT_DES></REQUEST_ERROR></detail></s:Fault>`);
  const edmHttp: Http = async (_url, init) => {
    const action = init.headers?.SOAPAction ?? "";
    const body = init.body ?? "";
    edmCalls.push({ action, body });
    // sahte EDM, servis tanımına uymayan isteği gerçek EDM gibi reddeder (kurallar/edm/istek-tipleri.json)
    const kural = edmIstekHatalari(body, "efatura").hatalar;
    if (kural.length) return { status: 500, text: fault(kural.join("; ")), bytes: Buffer.from("") };
    const op = action.replace(/"/g, "").split("/").pop()!.replace(/Request$/, "");
    const r = (x: string, status = 200) => ({ status, text: x, bytes: Buffer.from(x) });
    if (op === "Login") { logins++; return body.includes("<PASSWORD xmlns=\"\">dogru</PASSWORD>") ? r(env(`<LoginResponse xmlns="http://tempuri.org/"><SESSION_ID xmlns="">sess-${logins}</SESSION_ID></LoginResponse>`)) : r(fault("Kullanıcı adı veya şifre hatalı"), 500); }
    if (op === "CheckCounter") { if (expireOnce) { expireOnce = false; return r(fault("10011 Aktif oturum bulunamadı"), 500); } return r(env(`<CheckCounterResponse xmlns="http://tempuri.org/"><COUNTER_LEFT xmlns="">77</COUNTER_LEFT></CheckCounterResponse>`)); }
    if (op === "CheckUser") return r(env(`<CheckUserResponse xmlns="http://tempuri.org/"><USER xmlns=""><IDENTIFIER>9876543210</IDENTIFIER><ALIAS>urn:mail:defaultgb@alici.test</ALIAS><TITLE>ALICI A.Ş.</TITLE><UNIT>GB</UNIT></USER><USER xmlns=""><IDENTIFIER>9876543210</IDENTIFIER><ALIAS>urn:mail:defaultpk@alici.test</ALIAS><TITLE>ALICI A.Ş.</TITLE><UNIT>PK</UNIT></USER></CheckUserResponse>`));
    if (op === "SendInvoice") return r(env(`<SendInvoiceResponse xmlns="http://tempuri.org/"><REQUEST_RETURN xmlns=""><RETURN_CODE>0</RETURN_CODE></REQUEST_RETURN><INVOICE xmlns="" TRXID="0" UUID="${base.uuid}" ID="EFT2026000000001"><HEADER><STATUS>PACKAGE - PROCESSING</STATUS></HEADER></INVOICE></SendInvoiceResponse>`));
    if (op === "GetInvoiceStatus") return r(env(`<GetInvoiceStatusResponse xmlns="http://tempuri.org/"><INVOICE_STATUS xmlns="" TRXID="0" UUID="${base.uuid}" ID="EFT2026000000001"><STATUS>SEND - SUCCEED</STATUS><STATUS_DESCRIPTION>Başarıyla gönderildi</STATUS_DESCRIPTION></INVOICE_STATUS></GetInvoiceStatusResponse>`));
    if (op === "GetInvoice") {
      if (body.includes("<DIRECTION>IN</DIRECTION><CR_START_DATE>")) return r(env(`<GetInvoiceResponse xmlns="http://tempuri.org/"><INVOICE xmlns="" TRXID="0" UUID="in-9" ID="XYZ2026000000003"><HEADER><SENDER>1111111111</SENDER><SUPPLIER>TEDARİKÇİ LTD</SUPPLIER><ISSUE_DATE>2026-12-10</ISSUE_DATE><PAYABLE_AMOUNT currencyID="TRY">240.00</PAYABLE_AMOUNT><PROFILEID>TICARIFATURA</PROFILEID><INVOICE_TYPE>SATIS</INVOICE_TYPE><STATUS>WAIT_APPLICATION_RESPONSE</STATUS></HEADER></INVOICE></GetInvoiceResponse>`));
      return r(env(`<GetInvoiceResponse xmlns="http://tempuri.org/"><INVOICE xmlns="" TRXID="0" UUID="${base.uuid}" ID="EFT2026000000001"><HEADER/><CONTENT xmlns:a="http://www.w3.org/2005/05/xmlmime" a:contentType="text/plain">${Buffer.from("%PDF-1.7 sahte").toString("base64")}</CONTENT></INVOICE></GetInvoiceResponse>`));
    }
    if (op === "SendInvoiceResponseWithServerSign") return r(env(`<SendInvoiceResponseWithServerSignResponse xmlns="http://tempuri.org/"><REQUEST_RETURN xmlns=""><RETURN_CODE>0</RETURN_CODE></REQUEST_RETURN></SendInvoiceResponseWithServerSignResponse>`));
    return r(fault("Bilinmeyen işlem"), 500);
  };
  const edmCfg = { url: "https://test.edmbilisim.com.tr/EFaturaEDM21ea/EFaturaEDM.svc", username: "kullanici", password: "dogru", senderAlias: "urn:mail:defaultgb@ornek.test", companyVkn: "1234567890" };
  const edm = new EdmProvider(edmCfg, edmHttp);

  await t("EDM: giriş, oturum düşünce yeniden giriş, kontör", async () => {
    const r = await edm.testConnection();
    assert.equal(r.credits, 77); assert.equal(logins, 2);
    const login = edmCalls.find((c) => c.action.endsWith('LoginRequest"'))!;
    assert.match(login.body, /<LoginRequest xmlns="http:\/\/tempuri.org\/"><REQUEST_HEADER xmlns=""><SESSION_ID>0<\/SESSION_ID>/);
    assert.match(login.body, /<COMPRESSED>N<\/COMPRESSED>/);
    assert.match(edmCalls.at(-1)!.body, /<SESSION_ID>sess-2<\/SESSION_ID>/);
    assert.equal(edmCalls.at(-1)!.action, '"CheckCounterRequest"');
    assert.equal(login.action, '"LoginRequest"');
  });
  await t("EDM: mükellef sorgusu yalnız PK etiketini alır", async () => {
    assert.deepEqual(await edm.lookupTaxpayer("9876543210"), { isTaxpayer: true, aliases: ["urn:mail:defaultpk@alici.test"], title: "ALICI A.Ş." });
  });
  await t("EDM: e-Fatura gönderimi UBL'i base64 içinde yollar", async () => {
    const r = await edm.send(out);
    assert.deepEqual(r, { uuid: base.uuid, invoiceNo: "EFT2026000000001", status: "Paketleme: işleniyor" });
    const b = edmCalls.at(-1)!.body;
    assert.match(b, /<RECEIVER xmlns="" vkn="9876543210" alias="urn:mail:defaultpk@alici.test"\/>/);
    assert.match(b, /<EARCHIVE>false<\/EARCHIVE>/); assert.match(b, /<TO>urn:mail:defaultpk@alici.test<\/TO>/);
    const content = text(b, "CONTENT")!;
    assert.match(Buffer.from(content, "base64").toString("utf8"), /<cbc:UUID>11111111-2222-3333-4444-555555555555<\/cbc:UUID>/);
  });
  await t("EDM: e-Arşiv gönderiminde EARCHIVE=true, alıcı etiketi yok", async () => {
    await edm.send(buildOut({ ...base, kind: "EARSIV" }));
    const b = edmCalls.at(-1)!.body;
    assert.match(b, /<EARCHIVE>true<\/EARCHIVE>/); assert.ok(!b.includes("<TO>")); assert.ok(!b.includes('<RECEIVER xmlns=""'));
  });
  await t("EDM: durum, PDF, yanıt, gelen faturalar", async () => {
    assert.deepEqual(await edm.status(base.uuid), { state: "OK", text: "Gönderim: başarılı", invoiceNo: "EFT2026000000001" });
    const f = await edm.download(base.uuid, "EFATURA", "pdf", "OUT");
    assert.equal(f.bytes.toString(), "%PDF-1.7 sahte"); assert.equal(f.fileName, "EFT2026000000001.pdf");
    await edm.answer("in-9", true, null, "ABC2026000000007");
    assert.match(edmCalls.at(-1)!.body, /<STATUS xmlns="">KABUL<\/STATUS><INVOICE xmlns="" TRXID="0" UUID="in-9" ID="ABC2026000000007"\/><CREATERETURNINVOICE xmlns="">false<\/CREATERETURNINVOICE>/);
    const inc = await edm.listIncoming(new Date("2026-12-01"), new Date("2026-12-12"));
    assert.equal(inc.length, 1); assert.equal(inc[0].senderName, "TEDARİKÇİ LTD"); assert.equal(inc[0].payable, 240); assert.equal(inc[0].profile, "TICARIFATURA");
  });
  await t("EDM: her işlem öneksiz İşlemRequest SOAPAction ile gider; istek kökü aynı adla", async () => {
    const ops = [...new Set(edmCalls.map((c) => c.action))];
    for (const a of ["LoginRequest", "CheckCounterRequest", "CheckUserRequest", "SendInvoiceRequest", "GetInvoiceStatusRequest", "GetInvoiceRequest", "SendInvoiceResponseWithServerSignRequest"]) assert.ok(ops.includes(`"${a}"`), a);
    assert.ok(ops.every((a) => /^"[A-Za-z]+Request"$/.test(a)), ops.join(", "));
    for (const c of edmCalls) { const op = c.action.replace(/"/g, ""); assert.ok(c.body.includes(`<${op} xmlns="http://tempuri.org/">`), op); }
  });
  await t("EDM: hatalı şifre okunur mesaj, şifre mesajda yok", async () => {
    const bad = new EdmProvider({ ...edmCfg, username: "baska", password: "yanlis" }, edmHttp);
    await assert.rejects(() => bad.testConnection(), (e) => e instanceof EInvoiceError && e.message === "EDM: Kullanıcı adı veya şifre hatalı" && !e.message.includes("yanlis"));
  });
  await t("EDM: \"The caller was not authenticated\" düşen oturum sayılır, bir kez yeniden girer", async () => {
    let n = 0, dropped = false;
    const h: Http = async (_u, init) => {
      const a = String(init.headers?.SOAPAction ?? "").replace(/"/g, "");
      const r = (x: string, status = 200) => ({ status, text: x, bytes: Buffer.from(x) });
      if (a === "LoginRequest") { n++; return r(env(`<LoginResponse xmlns="http://tempuri.org/"><SESSION_ID xmlns="">o${n}</SESSION_ID></LoginResponse>`)); }
      if (!dropped) { dropped = true; return r(env(`<s:Fault><faultcode>s:Client</faultcode><faultstring xml:lang="en-US">The caller was not authenticated by the service.</faultstring></s:Fault>`), 500); }
      return r(env(`<CheckCounterResponse xmlns="http://tempuri.org/"><COUNTER_LEFT xmlns="">5</COUNTER_LEFT></CheckCounterResponse>`));
    };
    const e2 = new EdmProvider({ ...edmCfg, username: "oturum" }, h);
    assert.equal(await e2.creditsLeft(), 5); assert.equal(n, 2);
  });
  await t("test numarası GİB biçiminde, 5 ile başlar, dolu numarayı atlar", async () => {
    const seen = new Set<string>();
    const a = await uniqueTestNo("ARS", 2026, async (x) => seen.has(x), Date.UTC(2026, 0, 1));
    assert.match(a, /^ARS20265\d{8}$/); seen.add(a);
    const b = await uniqueTestNo("ARS", 2026, async (x) => seen.has(x), Date.UTC(2026, 0, 1));
    assert.notEqual(a, b); assert.match(await uniqueTestNo("EFT", 2026, async () => false, Date.UTC(2026, 11, 31, 20)), /^EFT20268\d{8}$/);
    assert.ok(isDuplicateNo("UUID=x ID=ARS2026000000001 için Daha önce gönderdiğiniz bir faturayı tekrar göndermeye çalıştınız"));
  });
  await t("EDM: durum sorgusunda \"Fatura bulunamadı\" yok sayılır, ağ hatası fırlatılır; durum Türkçe", async () => {
    let mode = "yok";
    const h: Http = async (_u, init) => {
      const a = String(init.headers?.SOAPAction ?? "").replace(/"/g, "");
      const r = (x: string, status = 200) => ({ status, text: x, bytes: Buffer.from(x) });
      if (a === "LoginRequest") return r(env(`<LoginResponse xmlns="http://tempuri.org/"><SESSION_ID xmlns="">d1</SESSION_ID></LoginResponse>`));
      if (mode === "yok") return r(env(`<s:Fault><faultcode>s:Client</faultcode><faultstring xml:lang="tr-TR">Fatura bulunamadı</faultstring></s:Fault>`), 500);
      if (mode === "ag") throw new EInvoiceError("Entegratöre bağlanılamadı", true);
      return r(env(`<GetInvoiceStatusResponse xmlns="http://tempuri.org/"><INVOICE_STATUS xmlns="" TRXID="0" UUID="u1" ID="ARS2026500000001"><STATUS>PACKAGE - PROCESSING</STATUS></INVOICE_STATUS></GetInvoiceStatusResponse>`));
    };
    const e3 = new EdmProvider({ ...edmCfg, username: "durum" }, h);
    assert.equal((await e3.status("u1")).state, "UNKNOWN");
    // [2026-12-29] gerçek EDM: kısa metin "Fatura bulunamadı", ayrıntıda "Session ID" geçer; yeniden giriş yapılmamalı
    let girisler = 0;
    const h2: Http = async (_u, init) => {
      const a = String(init.headers?.SOAPAction ?? "").replace(/"/g, "");
      const r = (x: string, status = 200) => ({ status, text: x, bytes: Buffer.from(x) });
      if (a === "LoginRequest") { girisler++; return r(env(`<LoginResponse xmlns="http://tempuri.org/"><SESSION_ID xmlns="">d2</SESSION_ID></LoginResponse>`)); }
      return r(env(`<s:Fault><faultcode>s:Client</faultcode><faultstring xml:lang="tr-TR">Fatura bulunamadı</faultstring><detail><REQUEST_ERROR xmlns="http://schemas.i2i.com/ei/entity"><ERROR_CODE>0</ERROR_CODE><ERROR_SHORT_DES>Fatura bulunamadı</ERROR_SHORT_DES><ERROR_LONG_DES>Fatura bulunamadı. Session ID: d2</ERROR_LONG_DES></REQUEST_ERROR></detail></s:Fault>`), 500);
    };
    const e4 = new EdmProvider({ ...edmCfg, username: "durum2" }, h2);
    assert.equal((await e4.status("u1")).state, "UNKNOWN"); assert.equal(girisler, 1);
    mode = "ag"; await assert.rejects(() => e3.status("u1"));
    mode = "var"; assert.deepEqual(await e3.status("u1"), { state: "WAIT", text: "Paketleme: işleniyor", invoiceNo: "ARS2026500000001" });
    assert.equal(einvStatusTr("SEND - SUCCEED"), "Gönderim: başarılı"); assert.equal(einvStatusTr("Başarıyla gönderildi"), "Başarıyla gönderildi");
  });
  await t("EDM durum tablosu (docs.edmbilisim.com.tr): başarılı, işleniyor, düzeltilip gönderilir, kesin ret", () => {
    const s = (st: string, d = "-") => { const r = edmState(st, d); return `${r.state}${r.final ? "!" : ""} ${r.text}`; };
    assert.equal(s("PACKAGE - PROCESSING"), "WAIT Paketleme: işleniyor");
    assert.equal(s("SEND - WAIT_GIB_RESPONSE"), "WAIT Gönderim: GİB yanıtı bekleniyor");
    assert.equal(s("UNKNOWN - UNKNOWN"), "WAIT Bilinmiyor");
    assert.equal(s("SEND - SUCCEED", "SUCCEED"), "OK Gönderim: başarılı");
    assert.equal(s("SEND - WAIT_APPLICATION_RESPONSE"), "OK Gönderim: alıcının yanıtı bekleniyor");
    assert.equal(s("ACCEPTED - SUCCEED", "SUCCEED"), "OK Alıcı kabul etti");
    assert.equal(s("PARTIALACCEPTED - SUCCEED"), "OK Alıcı kısmen kabul etti");
    assert.equal(s("SEND - FAILED", "Alıcı posta kutusu hatalı"), "FAIL Gönderim: hatalı · Alıcı posta kutusu hatalı");
    assert.equal(s("PACKAGE - FAIL"), "FAIL Paketleme: hatalı");
    assert.equal(s("REJECTED - SUCCEED", "SUCCEED"), "FAIL! Alıcı reddetti"); // eskiden "Başarılı" görünüyordu
    assert.equal(s("CANCELLED - SUCCEED"), "FAIL! İptal edildi");
  });
  await t("EDM hata kodları: oturum hatası ile veri hatası ayrılır (11019-11027 yeniden gönderilmez)", async () => {
    const giris: string[] = [];
    const mk = (short: string): Http => async (_u, init) => {
      const a = String(init.headers?.SOAPAction ?? "").replace(/"/g, "");
      const r = (x: string, status = 200) => ({ status, text: x, bytes: Buffer.from(x) });
      if (a === "LoginRequest") { giris.push(short); return r(env(`<LoginResponse xmlns="http://tempuri.org/"><SESSION_ID xmlns="">x</SESSION_ID></LoginResponse>`)); }
      return r(fault(short), 500);
    };
    for (const [short, oturum] of [["Aktif Session bulunamadi", true], ["GİB etiketiniz değişti, lütfen oturumu kapatıp tekrar giriş yapın", true], ["Gönderici VKN, oturum açtığınız firmanın VKN'si ile aynı olmalı", false], ["Gönderici etiketi oturum açtığınız firmanın GİB etiketi ile aynı olmalı", false]] as const) {
      giris.length = 0;
      const e = new EdmProvider({ ...edmCfg, username: `hk-${short.slice(0, 12)}` }, mk(short));
      await assert.rejects(() => e.creditsLeft());
      assert.equal(giris.length, oturum ? 2 : 1, short);
    }
    // "firma bulunamadı" hesap hatasıdır, "belge yok" sayılmaz (fırlatılır)
    const e2 = new EdmProvider({ ...edmCfg, username: "hk-firma" }, mk("Firma bulunamadi"));
    await assert.rejects(() => e2.status("u1"));
  });
  await t("EDM etiketleri urn:mail: önekiyle gider", () => {
    assert.equal(aliasOf(" defaultgb@edmbilisim.com.tr "), "urn:mail:defaultgb@edmbilisim.com.tr");
    assert.equal(aliasOf("URN:MAIL:pk@a.test"), "urn:mail:pk@a.test");
  });

  await t("XML yardımcıları: önekli ve öneksiz öğeler", () => {
    assert.equal(text(`<a:X y="1">v&amp;w</a:X>`, "X"), "v&w");
    assert.equal(blocks(`<INVOICE_STATUS/><INVOICE UUID="u"/>`, "INVOICE")[0].attrs.UUID, "u");
  });
  await t("tevkifat, genel iskonto ve döviz: tutarlar ve UBL", () => {
    const o = buildOut({ ...base, type: "TEVKIFAT", currency: "USD", fxRate: 34.5, discountAmount: 100,
      lines: [{ name: "Temizlik hizmeti", quantity: 1, unitPrice: 1000, vatRate: 20, discountPct: 0, withholdingCode: "616", withholdingName: "Diğer hizmetler", withholdingRate: 0.5 }],
      payment: { iban: "TR00 0000 0000 0000 0000 0000 00", currency: "USD" } });
    assert.equal(o.lines[0].net, 900); assert.equal(o.lines[0].discount, 100); assert.equal(o.lines[0].vat, 180); assert.equal(o.lines[0].withholding, 90);
    assert.equal(o.totals.payable, 990); assert.equal(o.typeCode, "TEVKIFAT"); assert.equal(o.currency, "USD");
    const x = buildUbl(o);
    assert.match(x, /<cbc:DocumentCurrencyCode>USD<\/cbc:DocumentCurrencyCode>/);
    assert.match(x, /<cac:PricingExchangeRate><cbc:SourceCurrencyCode>USD<\/cbc:SourceCurrencyCode><cbc:TargetCurrencyCode>TRY<\/cbc:TargetCurrencyCode><cbc:CalculationRate>34.5<\/cbc:CalculationRate>/);
    assert.match(x, /<cac:WithholdingTaxTotal><cbc:TaxAmount currencyID="USD">90.00<\/cbc:TaxAmount>/);
    assert.match(x, /<cbc:TaxTypeCode>616<\/cbc:TaxTypeCode>/);
    assert.match(x, /<cbc:PayableAmount currencyID="USD">990.00<\/cbc:PayableAmount>/);
    assert.match(x, /<cbc:ID>TR000000000000000000000000<\/cbc:ID><cbc:CurrencyCode>USD/);
    // sıra: TaxTotal → WithholdingTaxTotal → LegalMonetaryTotal
    assert.ok(x.indexOf("<cac:TaxTotal>") < x.indexOf("<cac:WithholdingTaxTotal>") && x.indexOf("<cac:WithholdingTaxTotal>") < x.indexOf("<cac:LegalMonetaryTotal>"));
  });

  await t("ihracat: alıcı GTB, yabancı alıcı, GTİP, teslim şartı, istisna kodu", () => {
    const o = buildOut({ ...base, type: "IHRACAT", currency: "EUR", fxRate: 37,
      lines: [{ name: "Pompa", quantity: 2, unitPrice: 500, vatRate: 0, discountPct: 0, exemptionCode: "301", exemptionReason: "Mal ihracatı", gtip: "841370810000" }],
      export: { incoterm: "FOB", transport: "1", country: "Almanya", buyer: { vknTckn: "DE123", name: "Kunde GmbH", city: "Berlin", country: "Almanya" } } });
    assert.equal(o.profile, "IHRACAT"); assert.equal(o.typeCode, "ISTISNA"); assert.equal(o.customer.vknTckn, "1460415308");
    const x = buildUbl(o);
    assert.match(x, /<cbc:ProfileID>IHRACAT<\/cbc:ProfileID>/);
    assert.match(x, /<cac:BuyerCustomerParty>.*Kunde GmbH/);
    assert.match(x, /<cbc:ID schemeID="INCOTERMS">FOB<\/cbc:ID>/);
    assert.match(x, /<cbc:RequiredCustomsID>841370810000<\/cbc:RequiredCustomsID>/);
    assert.match(x, /<cbc:TaxExemptionReasonCode>301<\/cbc:TaxExemptionReasonCode>/);
  });

  await t("gelen UBL'den alış satırları okunur", () => {
    const o = buildOut({ ...base, lines: [...base.lines, { name: "Hizmet", quantity: 1, unitPrice: 200, vatRate: 20, discountPct: 0, withholdingCode: "616", withholdingRate: 0.5 }] });
    const r = parseIncomingUbl(buildUbl(o));
    assert.equal(r.currency, "TRY"); assert.equal(r.lines.length, 3);
    assert.equal(r.lines[0].name, "Kombi bakımı"); assert.equal(r.lines[0].unitPrice, 1000); assert.equal(r.lines[0].discountPct, 10); assert.equal(r.lines[0].vatRate, 20); assert.equal(r.lines[0].unit, "Adet");
    assert.equal(r.lines[1].name, "Conta <özel>"); assert.equal(r.lines[1].quantity, 2.5); assert.equal(r.lines[1].exemptionCode, "351");
    assert.equal(r.lines[2].withholdingCode, "616");
    assert.equal(r.payable, o.totals.payable);
  });
  await t("fatura tasarımı: XSLT UBL'e imzadan önce gömülür, metinler kaçışlı", () => {
    const look = { ...DEFAULT_DESIGN, accent: "#aa3300", logo: "sol" as const, footer: "Alt <not> & ödeme", bankIds: [] };
    const xslt = buildXslt(look, { logo: null, banks: ["Banka · IBAN TR00"] });
    assert.match(xslt, /^<\?xml[^>]*>\s*<xsl:stylesheet version="1\.0"/);
    assert.ok(xslt.includes("Alt &lt;not&gt; &amp; ödeme"));
    const x = buildUbl({ ...buildOut(base), xslt: { name: "sonka-fatura.xslt", content: xslt } });
    const i = x.indexOf("<cac:AdditionalDocumentReference>");
    assert.ok(i > 0 && i < x.indexOf("<cac:Signature>"));
    assert.match(x, /<cbc:DocumentType>XSLT<\/cbc:DocumentType>/);
    const b64 = /<cbc:EmbeddedDocumentBinaryObject[^>]*>([^<]+)</.exec(x)![1];
    assert.equal(Buffer.from(b64, "base64").toString("utf8"), xslt);
    assert.ok(!buildUbl(buildOut(base)).includes("AdditionalDocumentReference"));
  });

  await t("tutar yazıyla UBL notunda, tasarımda toplamların altında (Not listesinde değil)", () => {
    const o = buildOut({ ...base, words: true });
    const w = o.notes[o.notes.length - 1];
    assert.match(w, /^Yalnız .*TürkLirası/);
    assert.ok(buildUbl(o).includes(`<cbc:Note>${w}</cbc:Note>`));
    assert.ok(!buildOut(base).notes.some((n) => n.startsWith("Yalnız ")));
    const xs = buildXslt({ ...DEFAULT_DESIGN, accent: "#000000", logo: "yok" as const, footer: "", bankIds: [] }, { logo: null, banks: [] });
    assert.ok(xs.includes("cbc:Note[starts-with(.,'Yalnız ')]") && xs.includes("cbc:Note[not(starts-with(.,'Yalnız '))]"));
    assert.ok(!buildXslt({ ...DEFAULT_DESIGN, accent: "#000000", logo: "yok" as const, footer: "", fields: { ...DEFAULT_DESIGN.fields, yaziyla: false }, bankIds: [] }, { logo: null, banks: [] }).includes("cbc:Note[starts-with(.,'Yalnız ')]"));
  });

  await t("fatura tasarımı: tasarım gömülüyse BirFatura UBL ile gönderir", async () => {
    bfCalls.length = 0;
    const plain = { ...buildOut({ ...base, kind: "EARSIV", receiverAlias: null }), id: null };
    await bf.send({ ...plain, xslt: { name: "s.xslt", content: "<x/>" } });
    assert.equal(bfCalls.at(-1)!.url.split("/").pop(), "SendDocument");
  });

  await t("tutar yazıyla ve tasarım ayrıştırma", () => {
    assert.equal(sayiYaziyla(0), "sıfır"); assert.equal(sayiYaziyla(1000), "bin"); assert.equal(sayiYaziyla(1001), "binbir");
    assert.equal(sayiYaziyla(2_100_115), "ikimilyonyüzbinyüzonbeş");
    assert.equal(tutarYaziyla(13350.3, "TRY"), "Yalnız onüçbinüçyüzelliTürkLirası otuzKuruş");
    assert.equal(tutarYaziyla(1000, "USD"), "Yalnız binABDDoları");
    const d = parseDesign({ template: "<script>", size: "buyuk", cols: { kod: true, sira: "evet" }, title: "x".repeat(99) });
    assert.equal(d.template, "klasik"); assert.equal(d.size, "buyuk"); assert.equal(d.cols.kod, true); assert.equal(d.cols.sira, true); assert.equal(d.title.length, 40);
  });
  console.log(`\n${passed} test geçti`);
}

main().catch((e) => { console.error(e); process.exit(1); });
