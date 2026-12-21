import { requirePerm } from "@/lib/auth";
import { buildOut } from "@/lib/einvoice/build";
import { buildUbl } from "@/lib/einvoice/ubl";
import { companyPartyLoose } from "@/lib/einvoice/manager";
import type { SaleInfo } from "@/lib/saleInfo";
import { buildDespatchUbl } from "@/lib/einvoice/despatch";
import { sampleServiceXml } from "@/lib/serviceDocData";

export const runtime = "nodejs";

/** Örnek fatura UBL'i (XSLT kod ekranının önizlemesi için). Satıcı Ayarlar > Genel'deki firma bilgisidir; eksik alanlar "-" olur.
 *  ?ornek=internet internet satışı e-Arşiv, ?ornek=efatura e-Fatura örneği verir. Gönderilmez, kaydedilmez. */
export async function GET(req: Request) {
  await requirePerm("settings.general");
  // Adres tarayıcıda doğrudan açılırsa (eski "Örnek e-Faturayı bu şablonla aç" bağlantısı, yer imi) ham XML ağacı yerine
  // XSLT tasarım ekranına gönder. Kod ekranının kendi isteği x-sonka-onizleme başlığını gönderir (sayfa geçişinde bu başlık olmaz;
  // Sec-Fetch-Dest'e bakılmaz, çünkü internetsiz çalışma servis çalışanı sayfa isteklerini yeniden gönderince o başlık değişir).
  if (req.headers.get("x-sonka-onizleme") !== "1") return new Response(null, { status: 303, headers: { location: "/ayarlar/fatura-tasarimi?mod=xslt#xslt-kod" } });
  const q = new URL(req.url).searchParams;
  const ornek = q.get("ornek");
  const { party: supplier, missing } = await companyPartyLoose();
  const today = new Date();
  // [2026-12-21] Servis fişi örneği (?belge=servis): ?ornek=atolye atölyeye gelen cihaz, diğerleri saha işi
  if (q.get("belge") === "servis") return new Response(await sampleServiceXml(ornek === "atolye" ? "atolye" : "saha"), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "private, no-store" } });
  // [2026-12-21] e-İrsaliye örneği (?belge=irsaliye): ?ornek=kargo taşıyıcı firmalı, diğerleri kendi aracımızla
  if (q.get("belge") === "irsaliye") {
    const kargo = ornek === "kargo";
    const xml = buildDespatchUbl({
      uuid: "00000000-0000-4000-8000-000000000000", id: "ORN2026000000125", issueDate: today, shipDate: today, typeCode: "SEVK",
      notes: ["Sonka irsaliye no: SIR00123", ...(missing.length ? [`ÖRNEK: Ayarlar > Genel'de eksik firma bilgisi: ${missing.join(", ")}`] : [])],
      supplier,
      customer: { vknTckn: "1234567890", name: "Örnek Müşteri Ltd. Şti.", taxOffice: "Kadıköy", street: "Örnek Mah. Deneme Sok.", buildingNo: "1", district: "Kadıköy", city: "İstanbul", country: "Türkiye" },
      deliveryAddress: { street: "Şantiye: Sanayi Mah. 3. Cad.", district: "Tuzla", city: "İstanbul" },
      receiverAlias: "urn:mail:irsaliyepk@ornek", order: { id: "SP00045", date: today },
      driver: kargo ? null : { name: "Ali Yılmaz", tckn: "10000000146" }, plate: kargo ? null : "34 ABC 123", trailerPlate: kargo ? null : "34 DRS 01",
      carrier: kargo ? { taxNo: "1234567890", name: "Örnek Kargo A.Ş." } : null, trackingNo: kargo ? "KRG-0001234" : null,
      lines: [
        { name: "Su arıtma cihazı (5 aşamalı)", code: "SA-5", quantity: 1, unitCode: "C62", serials: "SN-2026-0001" },
        { name: "Yedek filtre seti", code: "FLT-SET", quantity: 2, unitCode: "SET" },
        { name: "Bağlantı hortumu", code: "HRT-6", quantity: 7.5, unitCode: "MTR" },
      ],
    });
    return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "private, no-store" } });
  }
  const ymd = (d: Date) => d.toISOString().slice(0, 10);
  const saleInfo: SaleInfo | null = ornek === "internet"
    ? { send: "ELEKTRONIK", internet: { web: supplier.website || "www.ornek-magaza.com.tr", payMethod: "KREDIKARTI/BANKAKARTI", payOther: null, payAgent: null, payDate: ymd(today), shipDate: ymd(today), carrierName: "Örnek Kargo A.Ş.", carrierTaxNo: "1234567890" } }
    : null;
  const efatura = ornek === "efatura";
  const out = buildOut({
    uuid: "00000000-0000-4000-8000-000000000000", id: efatura ? "ORN2026000000124" : "ORN2026000000123", issueDate: today, kind: efatura ? "EFATURA" : "EARSIV", scenario: efatura ? "TICARI" : "TEMEL", type: "SATIS",
    supplier,
    customer: { vknTckn: "1234567890", name: "Örnek Müşteri Ltd. Şti.", taxOffice: "Kadıköy", street: "Örnek Mah. Deneme Sok.", buildingNo: "1", district: "Kadıköy", city: "İstanbul", country: "Türkiye" },
    senderAlias: efatura ? "urn:mail:defaultgb@ornek" : null, receiverAlias: efatura ? "urn:mail:defaultpk@ornek" : null,
    lines: [
      { name: "Su arıtma cihazı (5 aşamalı)", code: "SA-5", barcode: null, quantity: 1, unitPrice: 9500, vatRate: 20, discountPct: 5, unitCode: "C62", unitName: "Adet" },
      { name: "Yedek filtre seti", code: "FLT-SET", barcode: null, quantity: 2, unitPrice: 750, vatRate: 20, discountPct: 0, unitCode: "SET", unitName: "Set" },
      { name: "Kurulum hizmeti", code: null, barcode: null, quantity: 1, unitPrice: 600, vatRate: 20, discountPct: 0, unitCode: "HUR", unitName: "Saat" },
    ],
    notes: ["Kurulum ve ilk filtre değişimi dahildir.", ...(missing.length ? [`ÖRNEK: Ayarlar > Genel'de eksik firma bilgisi: ${missing.join(", ")}`] : [])], docNo: "S-000123",
    zeroVat: { code: "351", reason: "" }, currency: "TRY", fxRate: null, discountPct: null, discountAmount: null,
    payment: null, export: null, ref: null, saleInfo,
  });
  return new Response(buildUbl(out), { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "private, no-store" } });
}
