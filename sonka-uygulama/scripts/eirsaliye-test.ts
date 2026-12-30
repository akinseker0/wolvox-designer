// e-İrsaliye: UBL DespatchAdvice ve sağlayıcıların sahte yanıtlarla testi. Gerçek BirFatura / EDM adresine istek gitmez.
// Çalıştırma: npx tsx scripts/eirsaliye-test.ts
import assert from "node:assert/strict";
import { edmIstekHatalari } from "./edmKural";
import { buildDespatchUbl, despatchProblems, postalIn, plateOf, tcknValid, GIB_DESPATCH_PK, type OutDespatch } from "../lib/einvoice/despatch";
import { BirFaturaProvider } from "../lib/einvoice/birfatura";
import { EdmProvider } from "../lib/einvoice/edm";
import { unzipFirst } from "../lib/einvoice/zip";
import { EInvoiceError, type Http } from "../lib/einvoice/types";
import { blocks, text, textAt } from "../lib/einvoice/xml";
import { checkXslt } from "../lib/einvoice/xsltCheck";
import { buildDespatchXslt } from "../lib/einvoice/despatchXslt";
import { lookFromParams } from "../lib/invoiceDesign";
import { activeKey, designsKey, xsltDesignKey, XSLT_ACTIVE_KEY, XSLT_DESIGNS_KEY } from "../lib/einvoice/xsltKeys";

let passed = 0;
const t = async (name: string, fn: () => unknown) => { await fn(); passed++; console.log("✓", name); };

const supplier = { vknTckn: "1234567890", name: "Örnek Su Arıtma Ltd. Şti.", taxOffice: "Kadıköy", street: "Deneme Sok.", buildingNo: "5", district: "Kadıköy", city: "İstanbul" };
const doc: OutDespatch = {
  uuid: "11111111-2222-3333-4444-555555555555", id: "IRS2026000000001", issueDate: new Date("2026-12-21T07:00:00Z"), shipDate: new Date("2026-12-21T08:15:00Z"), typeCode: "SEVK",
  notes: ["Sonka irsaliye no: SIR00012", "Kırılacak <eşya>"], supplier,
  customer: { vknTckn: "9876543210", name: "Alıcı A.Ş. & Ortakları", taxOffice: "Beşiktaş", street: "Levent Mah.", district: "Beşiktaş", city: "İstanbul" },
  deliveryAddress: { street: "Şantiye", district: "Tuzla", city: "İstanbul", postalZone: "34940" },
  receiverAlias: "urn:mail:irsaliyepk@alici.test", order: { id: "SP00004", date: new Date("2026-12-20T09:00:00Z") },
  driver: { name: "Ali Veli Yılmaz", tckn: "10000000146" }, plate: "34ABC123", trailerPlate: "34DRS01", carrier: null, trackingNo: null,
  lines: [{ name: "Arıtma cihazı", code: "ART-1", quantity: 2, unitCode: "C62", serials: "SN1, SN2" }, { name: "Filtre & conta", quantity: 1.5, unitCode: "KGM" }],
};

async function main() {
  await t("TC kimlik no denetimi", () => {
    assert.ok(tcknValid("10000000146"));
    assert.ok(!tcknValid("10000000147"));
    assert.ok(!tcknValid("01234567890"));
    assert.ok(!tcknValid("1234"));
  });

  await t("UBL DespatchAdvice: başlık, taraflar, kaçış", () => {
    const x = buildDespatchUbl(doc);
    assert.match(x, /^<\?xml version="1\.0" encoding="UTF-8"\?><DespatchAdvice xmlns="urn:oasis:names:specification:ubl:schema:xsd:DespatchAdvice-2"/);
    assert.match(x, /<cbc:ProfileID>TEMELIRSALIYE<\/cbc:ProfileID><cbc:ID>IRS2026000000001<\/cbc:ID>/);
    assert.match(x, /<cbc:IssueDate>2026-12-21<\/cbc:IssueDate><cbc:IssueTime>10:00:00<\/cbc:IssueTime><cbc:DespatchAdviceTypeCode>SEVK<\/cbc:DespatchAdviceTypeCode>/);
    assert.match(x, /Kırılacak &lt;eşya&gt;/);
    assert.match(x, /Alıcı A\.Ş\. &amp; Ortakları/);
    assert.equal(text(x, "LineCountNumeric"), "2");
    assert.equal(textAt(x, "OrderReference/ID"), "SP00004");
    assert.equal(textAt(x, "DespatchSupplierParty/PartyIdentification/ID"), "1234567890");
    assert.equal(textAt(x, "DeliveryCustomerParty/PartyIdentification/ID"), "9876543210");
    assert.ok(x.indexOf("<cac:Signature>") < x.indexOf("<cac:DespatchSupplierParty>"));
    assert.ok(x.indexOf("<cac:DeliveryCustomerParty>") < x.indexOf("<cac:Shipment>"));
    assert.ok(x.indexOf("<cac:Shipment>") < x.indexOf("<cac:DespatchLine>"));
    assert.ok(!x.includes("PriceAmount"), "e-İrsaliyede fiyat yazılmaz");
  });

  await t("UBL: sürücü, plaka, dorse, sevk adresi ve zamanı", () => {
    const x = buildDespatchUbl(doc);
    const sh = blocks(x, "Shipment")[0].inner;
    assert.match(sh, /<cbc:LicensePlateID schemeID="PLAKA">34ABC123<\/cbc:LicensePlateID>/);
    assert.match(sh, /<cbc:FirstName>Ali Veli<\/cbc:FirstName><cbc:FamilyName>Yılmaz<\/cbc:FamilyName><cbc:Title>Şoför<\/cbc:Title><cbc:NationalityID>10000000146<\/cbc:NationalityID>/);
    assert.match(sh, /<cbc:ID schemeID="DORSEPLAKA">34DRS01<\/cbc:ID>/);
    assert.equal(textAt(sh, "DeliveryAddress/CitySubdivisionName"), "Tuzla");
    assert.match(sh, /<cbc:ActualDespatchDate>2026-12-21<\/cbc:ActualDespatchDate><cbc:ActualDespatchTime>11:15:00<\/cbc:ActualDespatchTime>/);
    // UBL 2.1 sırası: ShipmentStage, Delivery, TransportHandlingUnit
    assert.ok(sh.indexOf("ShipmentStage") < sh.indexOf("<cac:Delivery>") && sh.indexOf("<cac:Delivery>") < sh.indexOf("TransportHandlingUnit"));
  });

  await t("UBL: satırlar (miktar, birim, seri notu, ürün kodu)", () => {
    const x = buildDespatchUbl(doc);
    const ls = blocks(x, "DespatchLine");
    assert.equal(ls.length, 2);
    assert.match(ls[0].inner, /<cbc:Note>Seri \/ lot: SN1, SN2<\/cbc:Note><cbc:DeliveredQuantity unitCode="C62">2<\/cbc:DeliveredQuantity>/);
    assert.match(ls[0].inner, /<cac:SellersItemIdentification><cbc:ID>ART-1<\/cbc:ID>/);
    assert.match(ls[1].inner, /<cbc:DeliveredQuantity unitCode="KGM">1\.5<\/cbc:DeliveredQuantity>/);
    assert.match(ls[1].inner, /Filtre &amp; conta/);
    assert.equal(textAt(ls[1].inner, "OrderLineReference/LineID"), "2");
  });

  await t("UBL: taşıyıcı firma (kargo) ve takip no", () => {
    const x = buildDespatchUbl({ ...doc, driver: null, plate: null, trailerPlate: null, carrier: { taxNo: "1111111111", name: "Hızlı Kargo A.Ş." }, trackingNo: "KRG-77", deliveryAddress: null });
    const sh = blocks(x, "Shipment")[0].inner;
    assert.ok(!sh.includes("ShipmentStage") && !sh.includes("TransportHandlingUnit"));
    assert.match(sh, /<cbc:TrackingID>KRG-77<\/cbc:TrackingID>/);
    assert.match(sh, /<cac:CarrierParty><cac:PartyIdentification><cbc:ID schemeID="VKN">1111111111<\/cbc:ID><\/cac:PartyIdentification><cac:PartyName><cbc:Name>Hızlı Kargo A\.Ş\.<\/cbc:Name>/);
    assert.equal(textAt(sh, "DeliveryAddress/CitySubdivisionName"), "Beşiktaş"); // sevk adresi yoksa alıcı adresi
  });

  await t("plaka, dorse, sürücü TC ve taşıyıcı vergi no kullanıcı yazdığı gibi gelse de GİB biçiminde gider (EDM 30.12.2026 reddi)", () => {
    const w = { ...doc, plate: "34 dnm 001", trailerPlate: "34-drs.01", driver: { name: "Ali Veli", tckn: "100 000 001 46" }, carrier: { taxNo: "111 111 1111", name: "Kargo & Ortak" } };
    assert.deepEqual(despatchProblems(w), []);
    const x = buildDespatchUbl(w);
    assert.match(x, /<cbc:LicensePlateID schemeID="PLAKA">34DNM001<\/cbc:LicensePlateID>/);
    assert.match(x, /<cbc:ID schemeID="DORSEPLAKA">34DRS01<\/cbc:ID>/);
    assert.match(x, /<cbc:NationalityID>10000000146<\/cbc:NationalityID>/);
    assert.match(x, /<cbc:ID schemeID="VKN">1111111111<\/cbc:ID>/);
    assert.equal(plateOf("06 abc 12"), "06ABC12");
    assert.match(despatchProblems({ ...doc, plate: "34 ÇAB 1" }).join(" "), /araç plakası "34 ÇAB 1" GİB'in kabul ettiği biçimde değil.*Ç, Ğ, Ö, Ş, Ü/);
    // tr-TR büyük harf "34 abi 01" → "34 ABİ 01" kaydedilir; GİB'e 34ABI01 gider
    assert.equal(plateOf("34 ABİ 01"), "34ABI01"); assert.equal(plateOf("34 abı 01"), "34ABI01");
    assert.deepEqual(despatchProblems({ ...doc, plate: "34 ABİ 01" }), []);
    assert.match(despatchProblems({ ...doc, plate: "99ABC1" }).join(" "), /araç plakası "99ABC1"/);
    assert.match(despatchProblems({ ...doc, trailerPlate: "DORSE" }).join(" "), /dorse plakası/);
  });

  await t("Eksik bilgi denetimi", () => {
    assert.deepEqual(despatchProblems(doc), []);
    const p = despatchProblems({ ...doc, driver: { name: "Ali", tckn: "12345678901" }, customer: { ...doc.customer, vknTckn: "" } });
    assert.equal(p.length, 2);
    assert.match(p.join(" "), /vergi no/);
    assert.match(p.join(" "), /taşıma bilgisi/);
    // GİB kuralı: kargoda da plaka gerekir; teslim adresinde posta kodu gerekir
    assert.deepEqual(despatchProblems({ ...doc, driver: null, plate: "34KRG34", carrier: { taxNo: "1111111111", name: "Kargo" } }), []);
    // GİB Schematron 21.12.2026: plaka yalnız sürücü yazılıysa zorunlu; taşıyıcı firmayla gönderimde gerekmez
    assert.deepEqual(despatchProblems({ ...doc, driver: null, plate: null, trailerPlate: null, carrier: { taxNo: "1111111111", name: "Kargo" } }), []);
    assert.equal(postalIn("Şantiye, 34 940 Tuzla / İstanbul"), "34940");
    assert.equal(despatchProblems({ ...doc, plate: null }).length, 1); // sürücü var ama plaka yok
    assert.match(despatchProblems({ ...doc, deliveryAddress: { ...doc.deliveryAddress!, postalZone: null } }).join(" "), /posta kodu/);
    assert.equal(postalIn("Levent Mah. No 3, 34330 Beşiktaş / İstanbul"), "34330");
    assert.equal(postalIn("No 123456, 99000"), null);
  });

  // ───────── BirFatura (sahte sunucu) ─────────
  const bfCalls: { url: string; body: Record<string, unknown> }[] = [];
  let pkResult: unknown = [{ identifier: "urn:mail:irsaliyepk@alici.test", documentType: "DESPATCHADVICE", title: "Alıcı A.Ş." }, { identifier: "urn:mail:defaultpk@alici.test", documentType: "INVOICE" }];
  const bfHttp: Http = async (url, init) => {
    const body = JSON.parse(init.body ?? "{}");
    bfCalls.push({ url, body });
    assert.equal(init.headers?.["X-Api-Key"], "anahtar");
    const ep = url.split("/").pop();
    const ok = (Result: unknown) => ({ status: 200, bytes: Buffer.from(""), text: JSON.stringify({ Success: true, Message: "", Code: 0, Result }) });
    if (ep === "GetUserPK") return ok(pkResult);
    if (ep === "SendDocument") return ok({ ettn: doc.uuid, documentNo: "BFI2026000000007" });
    if (ep === "GetOutBoxDocumentStatusesWithUUIDs") return ok([{ status: "SUCCEED", statusDescription: "Alıcıya ulaştı", documentNo: "BFI2026000000007" }]);
    if (ep === "DocumentDownloadByUUID") return ok({ documentBytes: Buffer.from("<DespatchAdvice/>").toString("base64") });
    return { status: 404, bytes: Buffer.from(""), text: "yok" };
  };
  const bf = new BirFaturaProvider({ baseUrl: "https://bf.test", apiKey: "anahtar", secretKey: "gizli", integrationKey: "", companyVkn: "1234567890" }, bfHttp);

  await t("BirFatura: e-İrsaliye posta kutusu (fatura kutusu ayıklanır)", async () => {
    const r = await bf.lookupDespatchUser("9876543210");
    assert.deepEqual(r.aliases, ["urn:mail:irsaliyepk@alici.test"]);
    assert.equal(r.isUser, true);
    pkResult = [];
    assert.equal((await bf.lookupDespatchUser("9876543210")).isUser, false);
    pkResult = [{ identifier: "urn:mail:defaultpk@alici.test" }];
    await assert.rejects(() => bf.lookupDespatchUser("9876543210"), (e: Error) => e instanceof EInvoiceError && /elle/.test(e.message));
  });

  await t("BirFatura: gönderim UBL zip, EIRSALIYE, alıcı etiketi", async () => {
    const r = await bf.sendDespatch({ ...doc, id: null });
    const c = bfCalls.find((x) => x.url.endsWith("/SendDocument"))!;
    assert.equal(c.url, "https://bf.test/api/OutEBelgeV2/SendDocument");
    assert.equal(c.body.systemTypeCodes, "EIRSALIYE");
    assert.equal(c.body.isDocumentNoAuto, true);
    assert.equal(c.body.receiverTag, doc.receiverAlias);
    const xml = unzipFirst(Buffer.from(String(c.body.documentBytes), "base64")).data.toString("utf8");
    assert.match(xml, /<DespatchAdvice /);
    assert.equal(r.invoiceNo, "BFI2026000000007");
  });

  await t("BirFatura: durum ve XML indirme", async () => {
    const s = await bf.despatchStatus(doc.uuid);
    assert.equal(s.state, "OK");
    assert.equal(bfCalls.at(-1)!.body.systemType, "EIRSALIYE");
    const f = await bf.downloadDespatch(doc.uuid, "xml");
    assert.equal(f.bytes.toString(), "<DespatchAdvice/>");
    assert.equal(bfCalls.at(-1)!.body.systemTypeCodes, "EIRSALIYE");
  });

  // ───────── EDM (sahte SOAP) ─────────
  const edmCalls: { action: string; body: string; url: string }[] = [];
  const env = (inner: string) => `<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body>${inner}</s:Body></s:Envelope>`;
  const edmHttp: Http = async (url, init) => {
    const action = String(init.headers?.SOAPAction ?? "").replace(/"/g, "");
    edmCalls.push({ action, body: init.body ?? "", url });
    const op = action.replace(/Request$/, "");
    assert.match(action, /^[A-Za-z]+Request$/, "SOAPAction öneksiz İşlemRequest olmalı");
    // sahte EDM servis tanımına uymayan isteği kabul etmez (kurallar/edm/istek-tipleri.json)
    assert.deepEqual(edmIstekHatalari(init.body ?? "", "eirsaliye").hatalar, [], `EDM ${op} isteği servis tanımına uymuyor`);
    const r = (x: string) => ({ status: 200, bytes: Buffer.from(x), text: x });
    if (op === "Login") return r(env(`<LoginResponse><SESSION_ID>S1</SESSION_ID></LoginResponse>`));
    if (op === "CheckUser") return r(env(`<CheckUserResponse><USER><IDENTIFIER>9876543210</IDENTIFIER><ALIAS>urn:mail:defaultpk@alici.test</ALIAS><TITLE>Alıcı</TITLE><DOCUMENTTYPE>INVOICE</DOCUMENTTYPE><UNIT>PK</UNIT></USER><USER><IDENTIFIER>9876543210</IDENTIFIER><ALIAS>urn:mail:irsaliyepk@alici.test</ALIAS><TITLE>Alıcı</TITLE><DOCUMENTTYPE>DESPATCHADVICE</DOCUMENTTYPE><UNIT>PK</UNIT></USER></CheckUserResponse>`));
    if (op === "SendDespatch") return r(env(`<SendDespatchResponse><DESPATCH UUID="${doc.uuid}" ID="IRS2026000000001"><STATUS>LOAD - SUCCEED</STATUS></DESPATCH></SendDespatchResponse>`));
    if (op === "GetDespatchStatus") return r(env(`<GetDespatchStatusResponse><DESPATCH_STATUS ID="IRS2026000000001"><STATUS>RECEIVE - WAIT_APPLICATION_RESPONSE</STATUS><STATUS_DESCRIPTION>Alıcıya iletildi</STATUS_DESCRIPTION></DESPATCH_STATUS></GetDespatchStatusResponse>`));
    if (op === "GetDespatch") return r(env(`<GetDespatchResponse><DESPATCH ID="IRS2026000000001"><CONTENT>${Buffer.from("%PDF-1.4 sahte").toString("base64")}</CONTENT></DESPATCH></GetDespatchResponse>`));
    return { status: 500, bytes: Buffer.from(""), text: env(`<s:Fault><faultstring>bilinmeyen</faultstring></s:Fault>`) };
  };
  const edm = new EdmProvider({ url: "https://edm.test/EFaturaEDM/EIrsaliyeEDM.svc", username: "u", password: "p", senderAlias: "urn:mail:irsaliyegb@ornek.test", companyVkn: "1234567890" }, edmHttp);

  await t("EDM: e-İrsaliye servisi, oturum, PK süzme", async () => {
    const r = await edm.lookupDespatchUser("9876543210");
    assert.deepEqual(r.aliases, ["urn:mail:irsaliyepk@alici.test"]);
    assert.equal(edmCalls[0].action, "LoginRequest");
    assert.ok(edmCalls.every((c) => c.url.endsWith("/EIrsaliyeEDM.svc")));
    assert.match(edmCalls[1].body, /<SESSION_ID>S1<\/SESSION_ID>/);
  });

  await t("EDM: SendDespatch başlık ve içerik", async () => {
    const r = await edm.sendDespatch(doc);
    const c = edmCalls.find((x) => x.action === "SendDespatchRequest")!;
    assert.match(c.body, /<SendDespatchRequest xmlns="http:\/\/tempuri.org\/">/);
    assert.match(c.body, /<DESPATCH xmlns="" TRXID="0" UUID="11111111-2222-3333-4444-555555555555" ID="IRS2026000000001">/);
    assert.match(c.body, /<FROM>urn:mail:irsaliyegb@ornek\.test<\/FROM><TO>urn:mail:irsaliyepk@alici\.test<\/TO>/);
    const content = text(c.body, "CONTENT")!;
    assert.match(Buffer.from(content, "base64").toString("utf8"), /<cbc:ProfileID>TEMELIRSALIYE/);
    assert.equal(r.invoiceNo, "IRS2026000000001");
  });

  await t("EDM: GB etiketi yoksa gönderilmez", async () => {
    const e2 = new EdmProvider({ url: "https://edm.test/x.svc", username: "u", password: "p", senderAlias: "", companyVkn: "1" }, edmHttp);
    await assert.rejects(() => e2.sendDespatch(doc), /gönderici birim etiketi/);
  });

  await t("EDM: durum (alıcıya ulaştı, yanıt bekleniyor = gönderildi) ve PDF indirme", async () => {
    // EDM Eİrsaliye Durumları: SEND - SUCCEED yok; alıcıya ulaşan irsaliye WAIT_APPLICATION_RESPONSE'ta bekler
    const s = await edm.despatchStatus(doc.uuid);
    assert.equal(s.state, "OK");
    assert.match(s.text, /alıcının yanıtı bekleniyor/);
    const f = await edm.downloadDespatch(doc.uuid, "pdf");
    assert.equal(f.bytes.subarray(0, 4).toString(), "%PDF");
    assert.match(edmCalls.at(-1)!.body, /<DESPATCH_CONTENT_TYPE xmlns="">PDF<\/DESPATCH_CONTENT_TYPE>/);
  });

  await t("GİB varsayılan posta kutusu sabit", () => assert.equal(GIB_DESPATCH_PK, "urn:mail:irsaliyepk@gib.gov.tr"));

  // ---- e-İrsaliye tasarımı (XSLT) ----
  const look = { ...lookFromParams(() => null, () => false), bankIds: [] };

  await t("Hazır e-İrsaliye şablonu: denetimden hatasız ve uyarısız geçer, fatura alanı aramaz", () => {
    const x = buildDespatchXslt(look, { logo: null });
    assert.deepEqual(checkXslt(x, "irsaliye"), { errors: [], warnings: [] });
    assert.match(x, /xmlns:des="urn:oasis:names:specification:ubl:schema:xsd:DespatchAdvice-2"/);
    assert.doesNotMatch(x, /PayableAmount|TaxTotal|InvoiceLine/);
  });

  await t("Hazır şablon: renk ve logo kaçışlı, geçersiz renk varsayılana döner", () => {
    const x = buildDespatchXslt({ ...look, accent: "red;}</style><script>" as string, logo: "sol" as typeof look.logo }, { logo: 'data:image/png;base64,AAA"><script>' });
    assert.doesNotMatch(x, /<script>/);
    assert.doesNotMatch(x, /red;\}/);
    assert.deepEqual(checkXslt(x, "irsaliye").errors, []);
  });

  await t("İrsaliye şablonu denetimi: irsaliye alanları aranır, karekod ve fatura alanları aranmaz", () => {
    const bos = `<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"><xsl:template match="/"><html/></xsl:template></xsl:stylesheet>`;
    const w = checkXslt(bos, "irsaliye").warnings.join(" | ");
    assert.match(w, /DespatchLine/);
    assert.match(w, /DeliveredQuantity/);
    assert.match(w, /DespatchSupplierParty/);
    assert.doesNotMatch(w, /karekod|PayableAmount|TaxTotal|InvoiceLine/);
    const wf = checkXslt(bos, "fatura").warnings.join(" | ");
    assert.match(wf, /PayableAmount/);
    assert.doesNotMatch(wf, /DespatchLine/);
  });

  await t("İrsaliye şablonu denetimi: güvenlik kuralları fatura ile aynı", () => {
    const bad = [
      `<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"><xsl:template match="/"><xsl:value-of select="document('file:///etc/passwd')"/></xsl:template></xsl:stylesheet>`,
      `<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"><xsl:include href="x.xslt"/></xsl:stylesheet>`,
      `<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:ms="urn:schemas-microsoft-com:xslt"><ms:script>x</ms:script></xsl:stylesheet>`,
      `<!DOCTYPE x [<!ENTITY e SYSTEM "file:///etc/passwd">]><xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"/>`,
    ];
    for (const b of bad) assert.ok(checkXslt(b, "irsaliye").errors.length > 0, b.slice(0, 80));
  });

  await t("e-İrsaliye tasarımları fatura tasarımlarından ayrı kayıtta durur", () => {
    assert.equal(designsKey("fatura"), XSLT_DESIGNS_KEY);
    assert.equal(activeKey("fatura"), XSLT_ACTIVE_KEY);
    assert.notEqual(designsKey("irsaliye"), designsKey("fatura"));
    assert.notEqual(activeKey("irsaliye"), activeKey("fatura"));
    assert.notEqual(xsltDesignKey("abc", "irsaliye"), xsltDesignKey("abc", "fatura"));
  });

  await t("Şablon e-İrsaliyeye gömülür: OrderReference'tan sonra, Signature'dan önce", () => {
    const x = buildDespatchUbl({ ...doc, xslt: { name: "sonka-irsaliye.xslt", content: "<x>ş</x>" } });
    const i = x.indexOf("<cac:AdditionalDocumentReference>");
    assert.ok(i > x.indexOf("<cac:OrderReference>") && i < x.indexOf("<cac:Signature>"));
    assert.match(x, /<cbc:DocumentType>XSLT<\/cbc:DocumentType>/);
    assert.ok(x.includes(`>${Buffer.from("<x>ş</x>", "utf8").toString("base64")}</cbc:EmbeddedDocumentBinaryObject>`));
    assert.doesNotMatch(buildDespatchUbl(doc), /AdditionalDocumentReference/);
  });

  console.log(`\n${passed} test geçti`);
}

main().catch((e) => { console.error(e); process.exit(1); });
