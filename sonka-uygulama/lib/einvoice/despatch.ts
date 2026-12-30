// e-İrsaliye (UBL-TR DespatchAdvice) belgesi ve XML'i. Wolvox'taki karşılığı: AsEIrsaliye_WolvoxU (irsaliye → e-İrsaliye köprüsü),
// AsUBLIrsaliye (UBL), EDespatchSenderU (entegratöre gönderim). Alanlar Wolvox IRSALIYE tablosundaki e-İrsaliye sütunlarıyla aynı anlamda:
// SOFOR_ADI_SOYADI / SOFOR_TC_KIMLIK_NO / SOFOR_ARAC_PLAKA / DORSE_PLAKA (sürücü ve araç), KARGO_VERGI_NO / KARGO_TICARI_UNVANI
// (taşıyıcı firma), EIRSALIYE_POSTA_KUTUSU (alıcı etiketi).
// Öğe sırası UBL 2.1 DespatchAdvice şemasına göre. İmzayı entegratör atar; burada imza yeri (cac:Signature) bırakılır.
// Fiyat yazılmaz (e-İrsaliyede isteğe bağlı); fiyat faturada.
// DOĞRULANMADI (GİB / entegratör test ortamında denenmeli): CustomizationID (TR1.2.1), plaka şema kodları (PLAKA, DORSEPLAKA),
// alıcı e-İrsaliye kullanıcısı değilken GİB'in varsayılan posta kutusu (GIB_DESPATCH_PK), DespatchContact zorunluluğu.
import { esc } from "./xml";
import { splitName, trDateTime } from "./ubl";
import type { Party } from "./types";

/** Alıcı e-İrsaliye kayıtlı kullanıcısı değilse e-İrsaliye GİB'in bu posta kutusuna gider, mal kâğıt çıktıyla taşınır. Doğrulanmadı. */
export const GIB_DESPATCH_PK = "urn:mail:irsaliyepk@gib.gov.tr";

export type DespatchLineOut = { name: string; code?: string | null; quantity: number; unitCode: string; serials?: string | null; orderLine?: string | null };

export type OutDespatch = {
  uuid: string; // ETTN
  id: string | null; // GİB irsaliye no (3 harf + yıl + 9 hane); null ise entegratör verir
  issueDate: Date; // düzenleme
  shipDate: Date; // fiili sevk tarihi ve saati
  typeCode: "SEVK";
  notes: string[];
  supplier: Party;
  customer: Party;
  /** Teslim adresi (sevk adresi). Yoksa alıcının adresi. */
  deliveryAddress?: { street?: string | null; district?: string | null; city?: string | null; postalZone?: string | null } | null;
  receiverAlias: string;
  senderAlias?: string | null;
  order?: { id: string; date: Date } | null;
  /** Sürücü ve araç (kendi aracımız / müşteri teslim) ya da taşıyıcı firma (kargo / nakliyeci); en az biri gerekir. */
  driver?: { name: string; tckn: string } | null;
  plate?: string | null;
  trailerPlate?: string | null;
  carrier?: { taxNo: string; name: string } | null;
  trackingNo?: string | null;
  lines: DespatchLineOut[];
  /** Ayarlar > Fatura tasarımı > e-İrsaliye "göm" açıksa görüntüleme şablonu (XSLT). */
  xslt?: { name: string; content: string } | null;
};

const NS = [
  'xmlns="urn:oasis:names:specification:ubl:schema:xsd:DespatchAdvice-2"',
  'xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"',
  'xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"',
  'xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2"',
  'xmlns:ds="http://www.w3.org/2000/09/xmldsig#"',
  'xmlns:xades="http://uri.etsi.org/01903/v1.3.2#"',
  'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"',
].join(" ");

const opt = (tag: string, v: string | null | undefined) => (v && v.trim() ? `<cbc:${tag}>${esc(v.trim())}</cbc:${tag}>` : "");
const q = (v: number) => String(Math.round(v * 1000) / 1000);

function address(p: { street?: string | null; buildingNo?: string | null; district?: string | null; city?: string | null; postalZone?: string | null; country?: string | null }) {
  return `${opt("StreetName", p.street)}${opt("BuildingNumber", p.buildingNo)}<cbc:CitySubdivisionName>${esc(p.district || p.city || "-")}</cbc:CitySubdivisionName><cbc:CityName>${esc(p.city || "-")}</cbc:CityName>${opt("PostalZone", p.postalZone)}<cac:Country><cbc:Name>${esc(p.country || "Türkiye")}</cbc:Name></cac:Country>`;
}

function party(p: Party) {
  const person = p.vknTckn.length === 11;
  const nm = splitName(p.name);
  return `<cac:Party>${opt("WebsiteURI", p.website)}`
    + `<cac:PartyIdentification><cbc:ID schemeID="${person ? "TCKN" : "VKN"}">${esc(p.vknTckn)}</cbc:ID></cac:PartyIdentification>`
    + (p.mersisNo ? `<cac:PartyIdentification><cbc:ID schemeID="MERSISNO">${esc(p.mersisNo)}</cbc:ID></cac:PartyIdentification>` : "")
    + (p.tradeRegistryNo ? `<cac:PartyIdentification><cbc:ID schemeID="TICARETSICILNO">${esc(p.tradeRegistryNo)}</cbc:ID></cac:PartyIdentification>` : "")
    + (person ? "" : `<cac:PartyName><cbc:Name>${esc(p.name)}</cbc:Name></cac:PartyName>`)
    + `<cac:PostalAddress>${address(p)}</cac:PostalAddress>`
    + `<cac:PartyTaxScheme><cac:TaxScheme><cbc:Name>${esc(p.taxOffice || "")}</cbc:Name></cac:TaxScheme></cac:PartyTaxScheme>`
    + (p.phone || p.email ? `<cac:Contact>${opt("Telephone", p.phone)}${opt("ElectronicMail", p.email)}</cac:Contact>` : "")
    + (person ? `<cac:Person><cbc:FirstName>${esc(nm.first)}</cbc:FirstName><cbc:FamilyName>${esc(nm.family)}</cbc:FamilyName></cac:Person>` : "")
    + `</cac:Party>`;
}

function carrierParty(c: { taxNo: string; name: string }) {
  const person = c.taxNo.length === 11;
  const nm = splitName(c.name);
  return `<cac:CarrierParty><cac:PartyIdentification><cbc:ID schemeID="${person ? "TCKN" : "VKN"}">${esc(c.taxNo)}</cbc:ID></cac:PartyIdentification>`
    + (person ? "" : `<cac:PartyName><cbc:Name>${esc(c.name)}</cbc:Name></cac:PartyName>`)
    + `<cac:PostalAddress><cbc:CitySubdivisionName>-</cbc:CitySubdivisionName><cbc:CityName>-</cbc:CityName><cac:Country><cbc:Name>Türkiye</cbc:Name></cac:Country></cac:PostalAddress>`
    + (person ? `<cac:Person><cbc:FirstName>${esc(nm.first)}</cbc:FirstName><cbc:FamilyName>${esc(nm.family)}</cbc:FamilyName></cac:Person>` : "")
    + `</cac:CarrierParty>`;
}

/** [2026-12-30] GİB plaka kuralı (UBL-TR Schematron): il kodu (01-81) + büyük harf + rakam, boşluksuz (34ABC123).
 *  Kullanıcının yazdığı boşluk, tire, nokta ve küçük harf gönderirken düzeltilir; kayıtta yazıldığı gibi kalır. */
export const PLATE = /^(0[1-9]|[1-7][0-9]|8[01])[A-Z]+[0-9]+$/;
export function plateOf(v: string | null | undefined): string {
  // i / ı / İ hepsi I (Türkçe büyük harf İ plakada geçmez); boşluk ve ayraçlar atılır
  return String(v ?? "").replace(/[iıİ]/g, "I").toUpperCase().replace(/[\s.\-_/]+/g, "");
}
/** Vergi no / TC kimlik no gibi yalnız rakam olan alanlar: boşluk ve ayraçlar atılır. */
export const digitsOf = (v: string | null | undefined) => String(v ?? "").replace(/\D/g, "");
const TR_HARF = /[ÇĞÖŞÜ]/;
function plateProblem(label: string, v: string | null | undefined): string | null {
  const x = plateOf(v);
  if (PLATE.test(x)) return null;
  return `${label} "${String(v ?? "").trim()}" GİB'in kabul ettiği biçimde değil: il kodu, harf ve rakam olmalı (örn. 34 ABC 123)${TR_HARF.test(x) ? "; Ç, Ğ, Ö, Ş, Ü harfleri plakada olmaz" : ""} (Sevk bilgisi)`;
}

/** Gönderimden önce eksikleri söyler (kullanıcıya gösterilir). Boş liste: gönderilebilir. */
/** GİB'in posta kodu kuralı: il kodu (01-81) + 3 hane. */
export const POSTAL = /^((0[1-9])|([1-7][0-9])|(8[0-1]))[0-9]{3}$/;
/** Serbest yazılmış adresteki posta kodu (yalnız tek başına duran 5 hane). */
export function postalIn(...texts: (string | null | undefined)[]): string | null {
  // "34330" ya da "34 330" (boşluklu yazılan da alınır)
  for (const t of texts) for (const m of String(t ?? "").matchAll(/(?<![\d])(\d{2})\s?(\d{3})(?![\d])/g)) if (POSTAL.test(m[1] + m[2])) return m[1] + m[2];
  return null;
}
function deliveryOf(d: OutDespatch) {
  return d.deliveryAddress && (d.deliveryAddress.city || d.deliveryAddress.street) ? d.deliveryAddress : d.customer;
}

export function despatchProblems(d: OutDespatch): string[] {
  const p: string[] = [];
  if (!/^\d{10,11}$/.test(d.customer.vknTckn)) p.push("alıcının vergi no ya da TC kimlik no'su (müşteri kartı)");
  if (!d.customer.city && !d.deliveryAddress?.city) p.push("alıcının ya da sevk adresinin ili");
  if (!d.lines.length) p.push("en az bir satır");
  if (d.lines.some((l) => !(l.quantity > 0))) p.push("her satırda sıfırdan büyük miktar");
  // [2026-12-29] GİB Schematron (UBL-TR, 27.07.2026): teslim adresinde geçerli posta kodu ve her durumda araç plakası zorunlu
  const da = deliveryOf(d);
  if (!POSTAL.test(da.postalZone ?? "")) p.push("teslim adresinin posta kodu (5 hane, örn. 34330): Sevk adresine yazın ya da müşterinin adres tarifine ekleyin");
  // GİB (Schematron 21.12.2026): araç plakası sürücü yazılıysa zorunlu; taşıyıcı firmayla gönderimde istenmez
  if (!(d.plate ?? "").trim()) { if (d.driver) p.push("araç plakası (Sevk bilgisi; sürücü yazılıysa plaka gerekir)"); }
  else { const e = plateProblem("araç plakası", d.plate); if (e) p.push(e); }
  if ((d.trailerPlate ?? "").trim()) { const e = plateProblem("dorse plakası", d.trailerPlate); if (e) p.push(e); }
  const hasDriver = !!(d.driver && d.driver.name.trim() && tcknValid(digitsOf(d.driver.tckn)));
  const hasCarrier = !!(d.carrier && /^\d{10,11}$/.test(digitsOf(d.carrier.taxNo)) && d.carrier.name.trim());
  if (!hasDriver && !hasCarrier) p.push("taşıma bilgisi: sürücü adı ve TC kimlik no ya da taşıyıcı firmanın vergi no ve unvanı (Sevk bilgisi)");
  return p;
}

export function buildDespatchUbl(d: OutDespatch): string {
  const { date, time } = trDateTime(d.issueDate);
  const ship = trDateTime(d.shipDate);
  const id = d.id ?? "";
  const s = d.supplier;
  const out: string[] = [];
  out.push(`<?xml version="1.0" encoding="UTF-8"?>`);
  out.push(`<DespatchAdvice ${NS}>`);
  out.push(`<ext:UBLExtensions><ext:UBLExtension><ext:ExtensionContent/></ext:UBLExtension></ext:UBLExtensions>`);
  out.push(`<cbc:UBLVersionID>2.1</cbc:UBLVersionID><cbc:CustomizationID>TR1.2.1</cbc:CustomizationID><cbc:ProfileID>TEMELIRSALIYE</cbc:ProfileID>`);
  out.push(`<cbc:ID>${esc(id)}</cbc:ID><cbc:CopyIndicator>false</cbc:CopyIndicator><cbc:UUID>${esc(d.uuid)}</cbc:UUID>`);
  out.push(`<cbc:IssueDate>${date}</cbc:IssueDate><cbc:IssueTime>${time}</cbc:IssueTime><cbc:DespatchAdviceTypeCode>${d.typeCode}</cbc:DespatchAdviceTypeCode>`);
  for (const n of d.notes) if (n.trim()) out.push(`<cbc:Note>${esc(n.trim().slice(0, 500))}</cbc:Note>`);
  out.push(`<cbc:LineCountNumeric>${d.lines.length}</cbc:LineCountNumeric>`);
  if (d.order) out.push(`<cac:OrderReference><cbc:ID>${esc(d.order.id)}</cbc:ID><cbc:IssueDate>${trDateTime(d.order.date).date}</cbc:IssueDate></cac:OrderReference>`);
  // Görüntüleme şablonu (UBL 2.1 sırası: OrderReference'tan sonra, Signature'dan önce). Doğrulanmadı (entegratör doğrulayıcısında denenmeli).
  if (d.xslt) out.push(`<cac:AdditionalDocumentReference><cbc:ID>${esc(d.uuid)}</cbc:ID><cbc:IssueDate>${date}</cbc:IssueDate><cbc:DocumentType>XSLT</cbc:DocumentType><cac:Attachment><cbc:EmbeddedDocumentBinaryObject characterSetCode="UTF-8" encodingCode="Base64" filename="${esc(d.xslt.name)}" mimeCode="application/xml">${Buffer.from(d.xslt.content, "utf8").toString("base64")}</cbc:EmbeddedDocumentBinaryObject></cac:Attachment></cac:AdditionalDocumentReference>`);
  out.push(`<cac:Signature><cbc:ID schemeID="VKN_TCKN">${esc(s.vknTckn)}</cbc:ID><cac:SignatoryParty><cac:PartyIdentification><cbc:ID schemeID="${s.vknTckn.length === 11 ? "TCKN" : "VKN"}">${esc(s.vknTckn)}</cbc:ID></cac:PartyIdentification><cac:PostalAddress>${address(s)}</cac:PostalAddress></cac:SignatoryParty><cac:DigitalSignatureAttachment><cac:ExternalReference><cbc:URI>#Signature_${esc(id || d.uuid)}</cbc:URI></cac:ExternalReference></cac:DigitalSignatureAttachment></cac:Signature>`);
  out.push(`<cac:DespatchSupplierParty>${party(s)}<cac:DespatchContact><cbc:Name>${esc(s.name)}</cbc:Name></cac:DespatchContact></cac:DespatchSupplierParty>`);
  out.push(`<cac:DeliveryCustomerParty>${party(d.customer)}</cac:DeliveryCustomerParty>`);
  // Taşıma: sürücü + plaka (ShipmentStage), taşıyıcı firma (Delivery/CarrierParty), dorse (TransportHandlingUnit)
  // plaka her durumda (GİB kuralı); sürücü varsa yanında
  const stage = plateOf(d.plate)
    ? `<cac:ShipmentStage><cac:TransportMeans><cac:RoadTransport><cbc:LicensePlateID schemeID="PLAKA">${esc(plateOf(d.plate))}</cbc:LicensePlateID></cac:RoadTransport></cac:TransportMeans>`
      + (d.driver ? `<cac:DriverPerson><cbc:FirstName>${esc(splitName(d.driver.name).first)}</cbc:FirstName><cbc:FamilyName>${esc(splitName(d.driver.name).family)}</cbc:FamilyName><cbc:Title>Şoför</cbc:Title><cbc:NationalityID>${esc(digitsOf(d.driver.tckn))}</cbc:NationalityID></cac:DriverPerson>` : "") + `</cac:ShipmentStage>`
    : "";
  const da = deliveryOf(d);
  const delivery = `<cac:Delivery>${opt("TrackingID", d.trackingNo)}<cac:DeliveryAddress>${address({ street: da.street, district: da.district, city: da.city, postalZone: da.postalZone })}</cac:DeliveryAddress>`
    + (d.carrier ? carrierParty({ ...d.carrier, taxNo: digitsOf(d.carrier.taxNo) }) : "")
    + `<cac:Despatch><cbc:ActualDespatchDate>${ship.date}</cbc:ActualDespatchDate><cbc:ActualDespatchTime>${ship.time}</cbc:ActualDespatchTime></cac:Despatch></cac:Delivery>`;
  const trailer = plateOf(d.trailerPlate) ? `<cac:TransportHandlingUnit><cac:TransportEquipment><cbc:ID schemeID="DORSEPLAKA">${esc(plateOf(d.trailerPlate))}</cbc:ID></cac:TransportEquipment></cac:TransportHandlingUnit>` : "";
  out.push(`<cac:Shipment><cbc:ID>1</cbc:ID>${stage}${delivery}${trailer}</cac:Shipment>`);
  d.lines.forEach((l, i) => {
    out.push(`<cac:DespatchLine><cbc:ID>${i + 1}</cbc:ID>${l.serials ? `<cbc:Note>${esc(`Seri / lot: ${l.serials}`.slice(0, 500))}</cbc:Note>` : ""}`
      + `<cbc:DeliveredQuantity unitCode="${esc(l.unitCode || "C62")}">${q(l.quantity)}</cbc:DeliveredQuantity>`
      + `<cac:OrderLineReference><cbc:LineID>${esc(l.orderLine || String(i + 1))}</cbc:LineID></cac:OrderLineReference>`
      + `<cac:Item><cbc:Name>${esc(l.name)}</cbc:Name>${l.code ? `<cac:SellersItemIdentification><cbc:ID>${esc(l.code)}</cbc:ID></cac:SellersItemIdentification>` : ""}</cac:Item></cac:DespatchLine>`);
  });
  out.push(`</DespatchAdvice>`);
  return out.join("");
}

/** TC kimlik no denetimi (11 hane, ilk hane 0 değil, iki denetim hanesi). */
export function tcknValid(v: string): boolean {
  if (!/^[1-9]\d{10}$/.test(v)) return false;
  const d = [...v].map(Number);
  const odd = d[0] + d[2] + d[4] + d[6] + d[8], even = d[1] + d[3] + d[5] + d[7];
  if ((((odd * 7 - even) % 10) + 10) % 10 !== d[9]) return false;
  return d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}
