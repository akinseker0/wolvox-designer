// UBL-TR 1.2 fatura XML'i (EDM'ye gönderilir; BirFatura'da iade gibi modelle gönderilemeyen faturalar için).
// Öğe sırası UBL 2.1 Invoice şemasına göre. İmzayı entegratör atar; burada imza yeri (cac:Signature) bırakılır.
// Doğrulanmadı: e-Arşiv "gönderim şekli" (ELEKTRONIK/KAGIT) UBL'de ayrı alan olarak yazılmıyor; e-Arşiv raporunu entegratör hazırlar.
// Elektronik iletimde "e-Arşiv izni kapsamında..." ibaresi ve internet satışı bilgileri notlara da yazılır (build.ts saleNotes).
// İnternet satışı (509 Tebliğ IV.2.4.5): web adresi satıcının WebsiteURI'sinde, taşıyan Delivery/CarrierParty'de, gönderim tarihi
// Delivery/Despatch/ActualDespatchDate'te, ödeme şekli / tarihi / aracısı PaymentMeans'te. Doğrulanmadı: entegratörlerin internet
// satışı alanlarını bu öğelerden okuduğu test ortamında denenmeli (EDM'de ayrıca INTERNETSALES başlığı true gider).
// Doğrulanmadı (GİB test ortamında denenmeli): tevkifat (WithholdingTaxTotal), döviz kuru (PricingExchangeRate), ödeme (PaymentMeans)
// ve ihracat profili (alıcı GTB, BuyerCustomerParty, satırda teslim şartı / GTİP / taşıma şekli; kap bilgisi yazılmıyor).
import { esc } from "./xml";
import type { OutInvoice, OutLine, Party } from "./types";
import { payMeansCode, payText, type InternetSale } from "../saleInfo";

const NS = [
  'xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"',
  'xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"',
  'xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"',
  'xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2"',
  'xmlns:ds="http://www.w3.org/2000/09/xmldsig#"',
  'xmlns:xades="http://uri.etsi.org/01903/v1.3.2#"',
  'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"',
].join(" ");

const m = (v: number) => (Math.round(v * 100) / 100).toFixed(2);
const q = (v: number) => String(Math.round(v * 1000) / 1000);
const amt = (tag: string, v: number, cur: string) => `<cbc:${tag} currencyID="${cur}">${m(v)}</cbc:${tag}>`;
const opt = (tag: string, v: string | null | undefined) => (v && v.trim() ? `<cbc:${tag}>${esc(v.trim())}</cbc:${tag}>` : "");

/** Europe/Istanbul tarih ve saat (YYYY-MM-DD, HH:mm:ss). */
export function trDateTime(d: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}:${p.second}` };
}

/** TCKN'li kişi için ad / soyad: son kelime soyad. */
export function splitName(full: string) {
  const w = full.trim().split(/\s+/);
  return w.length < 2 ? { first: w[0] ?? "", family: w[0] ?? "" } : { first: w.slice(0, -1).join(" "), family: w[w.length - 1] };
}

function address(p: Party) {
  return `<cac:PostalAddress>${opt("StreetName", p.street)}${opt("BuildingNumber", p.buildingNo)}<cbc:CitySubdivisionName>${esc(p.district || p.city || "-")}</cbc:CitySubdivisionName><cbc:CityName>${esc(p.city || "-")}</cbc:CityName>${opt("PostalZone", p.postalZone)}<cac:Country><cbc:Name>${esc(p.country || "Türkiye")}</cbc:Name></cac:Country></cac:PostalAddress>`;
}

function party(p: Party) {
  const person = p.vknTckn.length === 11;
  const nm = splitName(p.name);
  return `<cac:Party>${opt("WebsiteURI", p.website)}`
    + `<cac:PartyIdentification><cbc:ID schemeID="${person ? "TCKN" : "VKN"}">${esc(p.vknTckn)}</cbc:ID></cac:PartyIdentification>`
    // TTK md. 39/2. Doğrulanmadı: şema kodları (MERSISNO, TICARETSICILNO) GİB kod listesinden denetlenmeli.
    + (p.mersisNo ? `<cac:PartyIdentification><cbc:ID schemeID="MERSISNO">${esc(p.mersisNo)}</cbc:ID></cac:PartyIdentification>` : "")
    + (p.tradeRegistryNo ? `<cac:PartyIdentification><cbc:ID schemeID="TICARETSICILNO">${esc(p.tradeRegistryNo)}</cbc:ID></cac:PartyIdentification>` : "")
    + (person ? "" : `<cac:PartyName><cbc:Name>${esc(p.name)}</cbc:Name></cac:PartyName>`)
    + address(p)
    + `<cac:PartyTaxScheme><cac:TaxScheme><cbc:Name>${esc(p.taxOffice || "")}</cbc:Name></cac:TaxScheme></cac:PartyTaxScheme>`
    + (p.phone || p.email ? `<cac:Contact>${opt("Telephone", p.phone?.trim())}${opt("ElectronicMail", p.email?.replace(/\s+/g, ""))}</cac:Contact>` : "")
    + (person ? `<cac:Person><cbc:FirstName>${esc(nm.first)}</cbc:FirstName><cbc:FamilyName>${esc(nm.family)}</cbc:FamilyName></cac:Person>` : "")
    + `</cac:Party>`;
}

function taxCategory(t: { exemptionCode?: string | null; exemptionReason?: string | null }) {
  return `<cac:TaxCategory>${t.exemptionCode ? `<cbc:TaxExemptionReasonCode>${esc(t.exemptionCode)}</cbc:TaxExemptionReasonCode>${opt("TaxExemptionReason", t.exemptionReason)}` : ""}<cac:TaxScheme><cbc:Name>KDV</cbc:Name><cbc:TaxTypeCode>0015</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory>`;
}

function withholdingTotal(rows: { code: string; name?: string | null; rate: number; base: number; amount: number }[], cur: string) {
  const total = Math.round(rows.reduce((a, r) => a + r.amount, 0) * 100) / 100;
  return `<cac:WithholdingTaxTotal>${amt("TaxAmount", total, cur)}`
    + rows.map((r) => `<cac:TaxSubtotal>${amt("TaxableAmount", r.base, cur)}${amt("TaxAmount", r.amount, cur)}<cbc:Percent>${Math.round(r.rate * 100)}</cbc:Percent><cac:TaxCategory><cac:TaxScheme>${opt("Name", r.name ?? "KDV Tevkifat")}<cbc:TaxTypeCode>${esc(r.code)}</cbc:TaxTypeCode></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal>`).join("")
    + `</cac:WithholdingTaxTotal>`;
}

/** İnternet satışında taşıyan ve gönderim tarihi (UBL 2.1 Delivery sırası: CarrierParty, Despatch). */
function internetDelivery(i: InternetSale) {
  const carrier = i.carrierName && i.carrierTaxNo
    ? `<cac:CarrierParty><cac:PartyIdentification><cbc:ID schemeID="${i.carrierTaxNo.length === 11 ? "TCKN" : "VKN"}">${esc(i.carrierTaxNo)}</cbc:ID></cac:PartyIdentification>`
      + (i.carrierTaxNo.length === 11 ? "" : `<cac:PartyName><cbc:Name>${esc(i.carrierName)}</cbc:Name></cac:PartyName>`)
      + `<cac:PostalAddress><cbc:CitySubdivisionName>-</cbc:CitySubdivisionName><cbc:CityName>-</cbc:CityName><cac:Country><cbc:Name>Türkiye</cbc:Name></cac:Country></cac:PostalAddress>`
      + (i.carrierTaxNo.length === 11 ? `<cac:Person><cbc:FirstName>${esc(splitName(i.carrierName).first)}</cbc:FirstName><cbc:FamilyName>${esc(splitName(i.carrierName).family)}</cbc:FamilyName></cac:Person>` : "")
      + `</cac:CarrierParty>`
    : "";
  return `<cac:Delivery>${carrier}<cac:Despatch><cbc:ActualDespatchDate>${esc(i.shipDate)}</cbc:ActualDespatchDate></cac:Despatch></cac:Delivery>`;
}

/** İnternet satışında ödeme şekli, tarihi ve aracısı. */
function internetPayment(i: InternetSale) {
  return `<cac:PaymentMeans><cbc:PaymentMeansCode>${payMeansCode(i.payMethod)}</cbc:PaymentMeansCode>${i.payDate ? `<cbc:PaymentDueDate>${esc(i.payDate)}</cbc:PaymentDueDate>` : ""}`
    + `<cbc:InstructionNote>${esc(`İnternet satışı ödeme şekli: ${i.payMethod}${i.payMethod === "DIGER" || i.payAgent ? ` (${payText(i)})` : ""}`)}</cbc:InstructionNote></cac:PaymentMeans>`;
}

/** İhracatta asıl (yabancı) alıcı. */
function exportBuyer(p: Party) {
  return `<cac:BuyerCustomerParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID="PARTYTYPE">EXPORT</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>${esc(p.name)}</cbc:Name></cac:PartyName>`
    + `<cac:PostalAddress>${opt("StreetName", p.street)}<cbc:CitySubdivisionName>${esc(p.district || p.city || "-")}</cbc:CitySubdivisionName><cbc:CityName>${esc(p.city || "-")}</cbc:CityName><cac:Country><cbc:Name>${esc(p.country || "-")}</cbc:Name></cac:Country></cac:PostalAddress>`
    + `<cac:PartyLegalEntity><cbc:RegistrationName>${esc(p.name)}</cbc:RegistrationName>${p.vknTckn ? `<cbc:CompanyID>${esc(p.vknTckn)}</cbc:CompanyID>` : ""}</cac:PartyLegalEntity></cac:Party></cac:BuyerCustomerParty>`;
}

/** İhracat satırının teslim bilgisi: teslim şartı, GTİP, taşıma şekli. */
function exportDelivery(l: OutLine, e: NonNullable<OutInvoice["export"]>) {
  return `<cac:Delivery><cac:DeliveryAddress><cbc:CitySubdivisionName>${esc(e.buyer.district || e.buyer.city || "-")}</cbc:CitySubdivisionName><cbc:CityName>${esc(e.buyer.city || "-")}</cbc:CityName><cac:Country><cbc:Name>${esc(e.country)}</cbc:Name></cac:Country></cac:DeliveryAddress>`
    + `<cac:DeliveryTerms><cbc:ID schemeID="INCOTERMS">${esc(e.incoterm)}</cbc:ID></cac:DeliveryTerms>`
    + `<cac:Shipment><cbc:ID/><cac:GoodsItem>${opt("RequiredCustomsID", l.gtip)}</cac:GoodsItem><cac:ShipmentStage><cbc:TransportModeCode>${esc(e.transport)}</cbc:TransportModeCode></cac:ShipmentStage></cac:Shipment></cac:Delivery>`;
}

/** [2026-12-29] GİB ProfileIDType listesi: TEMEL/TICARI içeride kısa ad, UBL'de TEMELFATURA/TICARIFATURA (EDM Schematron reddetti). */
export const PROFILE_ID: Record<string, string> = { TEMEL: "TEMELFATURA", TICARI: "TICARIFATURA" };

/** [2026-12-30] GİB belge numarası (3 harf/rakam + yıl + 9 hane, 16 karakter): boşluk, tire, nokta atılır, büyük harf. */
export const GIB_DOC_NO = /^[A-Z0-9]{3}20[0-9]{2}[0-9]{9}$/;
export const docNoOf = (v: string | null | undefined) => String(v ?? "").replace(/[\s.\-_/]+/g, "").toUpperCase();

export function buildUbl(inv: OutInvoice): string {
  const cur = inv.currency;
  const { date, time } = trDateTime(inv.issueDate);
  const id = inv.id ?? "";
  const s = inv.supplier;
  const out: string[] = [];
  out.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  out.push(`<Invoice ${NS}>`);
  out.push(`<ext:UBLExtensions><ext:UBLExtension><ext:ExtensionContent/></ext:UBLExtension></ext:UBLExtensions>`);
  out.push(`<cbc:UBLVersionID>2.1</cbc:UBLVersionID><cbc:CustomizationID>TR1.2</cbc:CustomizationID>`);
  out.push(`<cbc:ProfileID>${PROFILE_ID[inv.profile] ?? inv.profile}</cbc:ProfileID><cbc:ID>${esc(id)}</cbc:ID><cbc:CopyIndicator>false</cbc:CopyIndicator>`);
  out.push(`<cbc:UUID>${esc(inv.uuid)}</cbc:UUID><cbc:IssueDate>${date}</cbc:IssueDate><cbc:IssueTime>${time}</cbc:IssueTime>`);
  out.push(`<cbc:InvoiceTypeCode>${inv.typeCode}</cbc:InvoiceTypeCode>`);
  for (const n of inv.notes) if (n.trim()) out.push(`<cbc:Note>${esc(n.trim())}</cbc:Note>`);
  out.push(`<cbc:DocumentCurrencyCode>${cur}</cbc:DocumentCurrencyCode><cbc:LineCountNumeric>${inv.lines.length}</cbc:LineCountNumeric>`);
  if (inv.typeCode === "IADE" && inv.ref) {
    out.push(`<cac:BillingReference><cac:InvoiceDocumentReference><cbc:ID>${esc(docNoOf(inv.ref.id))}</cbc:ID><cbc:IssueDate>${trDateTime(inv.ref.date).date}</cbc:IssueDate><cbc:DocumentTypeCode>IADE</cbc:DocumentTypeCode></cac:InvoiceDocumentReference></cac:BillingReference>`);
  }
  // VUK md. 230/5: irsaliye no ve tarihi (UBL 2.1 sırası: BillingReference'tan sonra, AdditionalDocumentReference'tan önce)
  for (const d of inv.despatch ?? []) out.push(`<cac:DespatchDocumentReference><cbc:ID>${esc(d.id)}</cbc:ID><cbc:IssueDate>${trDateTime(d.date).date}</cbc:IssueDate></cac:DespatchDocumentReference>`);
  // Görüntüleme şablonu (XSLT): UBL 2.1'de imzadan önce. Doğrulanmadı (entegratör doğrulayıcısında denenmeli).
  if (inv.xslt) out.push(`<cac:AdditionalDocumentReference><cbc:ID>${esc(inv.uuid)}</cbc:ID><cbc:IssueDate>${date}</cbc:IssueDate><cbc:DocumentType>XSLT</cbc:DocumentType><cac:Attachment><cbc:EmbeddedDocumentBinaryObject characterSetCode="UTF-8" encodingCode="Base64" filename="${esc(inv.xslt.name)}" mimeCode="application/xml">${Buffer.from(inv.xslt.content, "utf8").toString("base64")}</cbc:EmbeddedDocumentBinaryObject></cac:Attachment></cac:AdditionalDocumentReference>`);
  out.push(`<cac:Signature><cbc:ID schemeID="VKN_TCKN">${esc(s.vknTckn)}</cbc:ID><cac:SignatoryParty><cac:PartyIdentification><cbc:ID schemeID="${s.vknTckn.length === 11 ? "TCKN" : "VKN"}">${esc(s.vknTckn)}</cbc:ID></cac:PartyIdentification>${address(s)}</cac:SignatoryParty><cac:DigitalSignatureAttachment><cac:ExternalReference><cbc:URI>#Signature_${esc(id || inv.uuid)}</cbc:URI></cac:ExternalReference></cac:DigitalSignatureAttachment></cac:Signature>`);
  out.push(`<cac:AccountingSupplierParty>${party(s)}</cac:AccountingSupplierParty>`);
  out.push(`<cac:AccountingCustomerParty>${party(inv.customer)}</cac:AccountingCustomerParty>`);
  if (inv.export) out.push(exportBuyer(inv.export.buyer));
  if (inv.internet) out.push(internetDelivery(inv.internet));
  if (inv.internet) out.push(internetPayment(inv.internet));
  if (inv.payment?.iban) {
    const due = inv.payment.dueDate ? `<cbc:PaymentDueDate>${trDateTime(inv.payment.dueDate).date}</cbc:PaymentDueDate>` : "";
    out.push(`<cac:PaymentMeans><cbc:PaymentMeansCode>42</cbc:PaymentMeansCode>${due}<cac:PayeeFinancialAccount><cbc:ID>${esc(inv.payment.iban.replace(/[\s-]+/g, "").toUpperCase())}</cbc:ID><cbc:CurrencyCode>${esc(inv.payment.currency)}</cbc:CurrencyCode></cac:PayeeFinancialAccount></cac:PaymentMeans>`);
  }
  if (cur !== "TRY" && inv.fxRate) out.push(`<cac:PricingExchangeRate><cbc:SourceCurrencyCode>${esc(cur)}</cbc:SourceCurrencyCode><cbc:TargetCurrencyCode>TRY</cbc:TargetCurrencyCode><cbc:CalculationRate>${Math.round(inv.fxRate * 10000) / 10000}</cbc:CalculationRate></cac:PricingExchangeRate>`);
  out.push(`<cac:TaxTotal>${amt("TaxAmount", inv.totals.vat, cur)}`);
  for (const t of inv.taxes) out.push(`<cac:TaxSubtotal>${amt("TaxableAmount", t.base, cur)}${amt("TaxAmount", t.amount, cur)}<cbc:Percent>${t.rate}</cbc:Percent>${taxCategory(t)}</cac:TaxSubtotal>`);
  out.push(`</cac:TaxTotal>`);
  if (inv.withholdings?.length) out.push(withholdingTotal(inv.withholdings, cur));
  const T = inv.totals;
  out.push(`<cac:LegalMonetaryTotal>${amt("LineExtensionAmount", T.lineExtension, cur)}${amt("TaxExclusiveAmount", T.taxExclusive, cur)}${amt("TaxInclusiveAmount", T.taxInclusive, cur)}${amt("AllowanceTotalAmount", T.allowance, cur)}${amt("PayableAmount", T.payable, cur)}</cac:LegalMonetaryTotal>`);
  inv.lines.forEach((l, i) => {
    const base = Math.round((l.net + l.discount) * 100) / 100;
    out.push(`<cac:InvoiceLine><cbc:ID>${i + 1}</cbc:ID><cbc:InvoicedQuantity unitCode="${esc(l.unitCode)}">${q(l.quantity)}</cbc:InvoicedQuantity>${amt("LineExtensionAmount", l.net, cur)}`);
    if (inv.export) out.push(exportDelivery(l, inv.export));
    if (l.discount > 0) out.push(`<cac:AllowanceCharge><cbc:ChargeIndicator>false</cbc:ChargeIndicator><cbc:MultiplierFactorNumeric>${Math.round(l.discountPct * 100) / 10000}</cbc:MultiplierFactorNumeric>${amt("Amount", l.discount, cur)}${amt("BaseAmount", base, cur)}</cac:AllowanceCharge>`);
    out.push(`<cac:TaxTotal>${amt("TaxAmount", l.vat, cur)}<cac:TaxSubtotal>${amt("TaxableAmount", l.net, cur)}${amt("TaxAmount", l.vat, cur)}<cbc:Percent>${l.vatRate}</cbc:Percent>${taxCategory(l)}</cac:TaxSubtotal></cac:TaxTotal>`);
    if (l.withholdingCode && l.withholding) out.push(withholdingTotal([{ code: l.withholdingCode, name: l.withholdingName, rate: l.withholdingRate ?? 0, base: l.vat, amount: l.withholding }], cur));
    out.push(`<cac:Item><cbc:Name>${esc(l.name)}</cbc:Name>${l.code ? `<cac:SellersItemIdentification><cbc:ID>${esc(l.code)}</cbc:ID></cac:SellersItemIdentification>` : ""}</cac:Item>`);
    out.push(`<cac:Price><cbc:PriceAmount currencyID="${cur}">${(Math.round(l.unitPrice * 10000) / 10000).toFixed(4).replace(/0{1,2}$/, "")}</cbc:PriceAmount></cac:Price></cac:InvoiceLine>`);
  });
  out.push(`</Invoice>`);
  return out.join("");
}
