// Sonka'nın ürettiği her e-belge türünden örnek XML yazar (GİB kural denetimi için: scripts/ubl-kural-test.sh).
// Çalıştırma: npx tsx scripts/ubl-ornekler.ts <klasör>
// Dosya adı "<tür>__<senaryo>.xml"; tür efatura (e-Fatura ve e-İrsaliye) ya da earchive (e-Arşiv).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { buildOut, splitAddress } from "../lib/einvoice/build";
import { buildUbl } from "../lib/einvoice/ubl";
import { buildDespatchUbl, type OutDespatch } from "../lib/einvoice/despatch";
import { buildXslt } from "../lib/einvoice/xslt";
import { DEFAULT_DESIGN } from "../lib/invoiceDesign";

const dir = process.argv[2];
if (!dir) { console.error("klasör verin"); process.exit(2); }
mkdirSync(dir, { recursive: true });

const supplier = { vknTckn: "1234567801", name: "Örnek Su Arıtma Ltd. Şti.", taxOffice: "Kadıköy", street: "Deneme Sok.", buildingNo: "5", district: "Kadıköy", city: "İstanbul", country: "Türkiye", phone: "02160000000", email: "info@ornek.test", mersisNo: "0123456789000015", tradeRegistryNo: "123456" };
const kurum = { vknTckn: "9876543210", name: "Alıcı A.Ş. & Ortakları", taxOffice: "Beşiktaş", ...splitAddress("Levent Mah. No 3, Beşiktaş / İstanbul"), country: "Türkiye", email: "muhasebe@alici.test" };
const kisi = { vknTckn: "10000000146", name: "Ayşe Yılmaz Demir", taxOffice: null, ...splitAddress("Moda Cad. 12, Kadıköy / İstanbul"), country: "Türkiye", phone: "05000000000" };
const lines = [
  { name: "Arıtma cihazı bakımı", code: "BKM-1", quantity: 1, unitPrice: 1000, vatRate: 20, discountPct: 10, unitCode: "C62", unitName: "Adet" },
  { name: "Filtre <özel> & conta", quantity: 2.5, unitPrice: 40, vatRate: 10, discountPct: 0, unitCode: "KGM" },
  { name: "Kargo (KDV %0)", quantity: 1, unitPrice: 50, vatRate: 0, discountPct: 0 },
];
const base = {
  uuid: "11111111-2222-4333-8444-555555555555", id: "EFT2026000000001", issueDate: new Date("2026-12-29T09:30:00Z"),
  kind: "EFATURA" as const, scenario: "TEMEL" as const, type: "SATIS", supplier, customer: kurum,
  senderAlias: "urn:mail:defaultgb@ornek.test", receiverAlias: "urn:mail:defaultpk@alici.test",
  lines, notes: ["Deneme notu"], docNo: "SF00012", words: true,
  payment: { iban: "TR330006100519786457841326", currency: "TRY", dueDate: new Date("2027-01-28T00:00:00Z") },
};
const ars = { ...base, kind: "EARSIV" as const, id: "ARS2026000000001", receiverAlias: null };
const ref = { id: "EFT2026000000009", date: new Date("2026-12-20T10:00:00Z") };
const xslt = { name: "sonka-fatura.xslt", content: buildXslt({ ...DEFAULT_DESIGN, accent: "#0a4d68", logo: "yok" as const, footer: "", bankIds: [] }, { logo: null, banks: [] }) };

const inv: Record<string, Parameters<typeof buildOut>[0]> = {
  "efatura__temel-satis": base,
  "efatura__ticari-satis": { ...base, scenario: "TICARI" },
  "efatura__iade": { ...base, type: "IADE", ref },
  "efatura__tevkifat-doviz-iskonto": { ...base, type: "TEVKIFAT", currency: "USD", fxRate: 34.5, discountAmount: 100,
    lines: [{ name: "Temizlik hizmeti", quantity: 1, unitPrice: 1000, vatRate: 20, discountPct: 0, withholdingCode: "616", withholdingName: "Diğer hizmetler", withholdingRate: 0.5 }],
    payment: { iban: "TR330006100519786457841326", currency: "USD" } },
  "efatura__tevkifat-satir-karisik": { ...base, type: "TEVKIFAT", lines: [...lines.slice(0, 1), { name: "Yapım işi", quantity: 1, unitPrice: 500, vatRate: 20, discountPct: 0, withholdingCode: "601", withholdingName: "Yapım işleri", withholdingRate: 0.4 }] },
  "efatura__istisna": { ...base, type: "ISTISNA", lines: [{ name: "Ar-Ge hizmeti", quantity: 1, unitPrice: 800, vatRate: 0, discountPct: 0, exemptionCode: "350", exemptionReason: "Diğerleri" }] },
  "efatura__ihrac-kayitli": { ...base, type: "IHRAC_KAYITLI", lines: [{ name: "Pompa", quantity: 2, unitPrice: 500, vatRate: 20, discountPct: 0, exemptionCode: "701", exemptionReason: "3065 s. KDV 11/1-c md. Kapsamındaki İhraç Kayıtlı Teslimler", gtip: "841370810000" }] },
  "efatura__ihracat": { ...base, type: "IHRACAT", currency: "EUR", fxRate: 37,
    lines: [{ name: "Pompa", quantity: 2, unitPrice: 500, vatRate: 0, discountPct: 0, exemptionCode: "301", exemptionReason: "11/1-a Mal ihracatı", gtip: "841370810000", unitCode: "C62" }],
    export: { incoterm: "FOB", transport: "1", country: "Almanya", buyer: { vknTckn: "DE123456789", name: "Kunde GmbH", street: "Hauptstr. 1", city: "Berlin", district: "Mitte", country: "Almanya" } } },
  "efatura__genel-iskonto-yuzde": { ...base, discountPct: 5 },
  "efatura__gomulu-tasarim": { ...base },
  "efatura__iade-tevkifatli": { ...base, type: "IADE", ref, lines: [{ name: "Temizlik hizmeti", quantity: 1, unitPrice: 1000, vatRate: 20, discountPct: 0, withholdingCode: "616", withholdingName: "Diğer hizmetler", withholdingRate: 0.5 }] },
  "efatura__kesirli-miktar-sifir-fiyat": { ...base, lines: [{ name: "Su (lt)", quantity: 12.345, unitPrice: 1.2345, vatRate: 1, discountPct: 0, unitCode: "LTR" }, { name: "Hediye filtre", quantity: 1, unitPrice: 0, vatRate: 20, discountPct: 0 }] },
  "earchive__tevkifat": { ...ars, type: "TEVKIFAT", lines: [{ name: "Temizlik hizmeti", quantity: 1, unitPrice: 1000, vatRate: 20, discountPct: 0, withholdingCode: "616", withholdingName: "Diğer hizmetler", withholdingRate: 0.5 }] },
  "earchive__istisna": { ...ars, type: "ISTISNA", lines: [{ name: "Ar-Ge hizmeti", quantity: 1, unitPrice: 800, vatRate: 0, discountPct: 0, exemptionCode: "350", exemptionReason: "Diğerleri" }] },
  "earchive__doviz": { ...ars, currency: "EUR", fxRate: 37.25 },
  "earchive__gomulu-tasarim": ars,
  "earchive__kurumsal": ars,
  "earchive__bireysel": { ...ars, customer: kisi },
  "earchive__nihai-tuketici": { ...ars, customer: { vknTckn: "", name: "Nihai Tüketici", taxOffice: null, district: "Kadıköy", city: "İstanbul", country: "Türkiye" } },
  "earchive__iade": { ...ars, type: "IADE", customer: kisi, ref: { id: "ARS2026000000009", date: ref.date } },
  "earchive__internet-satis": { ...ars, customer: kisi, saleInfo: { send: "ELEKTRONIK", internet: { web: "https://www.ornek.test", payMethod: "KREDIKARTI", payOther: null, payAgent: "Banka", payDate: "2026-12-29", shipDate: "2026-12-29", carrierName: "Kargo A.Ş.", carrierTaxNo: "1111111111" } } },
  "earchive__kagit": { ...ars, customer: kisi, saleInfo: { send: "KAGIT", internet: null } },
};
// [2026-12-30] kullanıcının kötü yazdığı değerler: Sonka gönderirken düzeltmeli ya da GİB yine kabul etmeli
const kotuAd = "Ayşe\u0008 Şükrü <Öztürk> & \"Ortakları\" 'Ltd'";
Object.assign(inv, {
  "efatura__kotu-yazilmis": { ...base, scenario: "TICARI", type: "IADE", ref: { id: "eft 2026-000000009", date: ref.date },
    customer: { ...kurum, name: kotuAd, email: " muhasebe @alici.test ", phone: "+90 532 000 00 00" },
    notes: ["Not\u000Bsatırı & <özel> karakterler: çğıöşü ÇĞİÖŞÜ " + "uzun ".repeat(150)],
    payment: { iban: "tr33 0006 1005 1978 6457 8413 26", currency: "TRY" },
    lines: [
      { name: "Ürün\u0001 adı & <ölçü> " + "çok uzun ".repeat(40), quantity: 1.123456, unitPrice: 0, vatRate: 20, discountPct: 0 },
      { name: "Tam indirimli", quantity: 2, unitPrice: 50, vatRate: 20, discountPct: 100 },
      { name: "Normal", quantity: 3, unitPrice: 33.333333, vatRate: 10, discountPct: 0 },
    ] },
  "earchive__kotu-yazilmis": { ...ars, customer: { ...kisi, vknTckn: "100 000 001 46", name: "Cem", email: "a b@c.test" }, notes: ["\u0002" + kotuAd] },
});
for (const [name, p] of Object.entries(inv)) {
  const o = buildOut(p as never);
  writeFileSync(path.join(dir, `${name}.xml`), buildUbl(name.endsWith("gomulu-tasarim") ? { ...o, xslt: name.startsWith("earchive") ? { ...xslt, name: "sonka-earsiv.xslt" } : xslt } : o));
}

const desp: OutDespatch = {
  uuid: "11111111-2222-4333-8444-666666666666", id: "IRS2026000000001", issueDate: new Date("2026-12-29T07:00:00Z"), shipDate: new Date("2026-12-29T08:15:00Z"), typeCode: "SEVK",
  notes: ["Sonka irsaliye no: SIR00012"], supplier,
  customer: kurum, deliveryAddress: { street: "Şantiye", district: "Tuzla", city: "İstanbul", postalZone: "34940" },
  receiverAlias: "urn:mail:irsaliyepk@alici.test", order: { id: "SP00004", date: new Date("2026-12-28T09:00:00Z") },
  driver: { name: "Ali Veli Yılmaz", tckn: "10000000146" }, plate: "34ABC123", trailerPlate: "34DRS01", carrier: null, trackingNo: null,
  lines: [{ name: "Arıtma cihazı", code: "ART-1", quantity: 2, unitCode: "C62", serials: "SN1, SN2" }, { name: "Filtre & conta", quantity: 1.5, unitCode: "KGM" }],
};
writeFileSync(path.join(dir, "efatura__irsaliye-surucu.xml"), buildDespatchUbl(desp));
writeFileSync(path.join(dir, "efatura__irsaliye-tasiyici.xml"), buildDespatchUbl({ ...desp, driver: null, plate: "34KRG34", trailerPlate: null, deliveryAddress: null, carrier: { taxNo: "1111111111", name: "Nakliyat A.Ş." }, trackingNo: "KRG123", order: null, customer: { ...kisi, postalZone: "34710" } }));
// [2026-12-30] kullanıcının elle yazdığı biçimler (boşluk, küçük harf, ayraç): Sonka gönderirken düzeltir
writeFileSync(path.join(dir, "efatura__irsaliye-kotu-yazilmis.xml"), buildDespatchUbl({ ...desp, plate: "34 dnm 001", trailerPlate: "34-drs.01", driver: { name: "Ali  Veli", tckn: "100 000 001 46" }, carrier: { taxNo: "111 111 1111", name: "Kargo & <Ortak>" } }));
console.log(Object.keys(inv).length + 3, "örnek yazıldı:", dir);
