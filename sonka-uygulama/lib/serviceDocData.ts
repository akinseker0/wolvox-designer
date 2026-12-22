import "server-only";
import { FEATURES } from "./features";
// [2026-12-21] Servis fişi XML'inin verisi (iş emrinden) ve servis fişinde kullanılan tasarım. Saf kısım lib/serviceDoc.ts'te.
import { db } from "./db";
import { n, isoDate, showPhone } from "./format";
import { companyInfo } from "./quoteData";
import { logoBuffer } from "./pdf";
import { COST_TYPE, PRIORITY, REQUEST_TYPE, costTotals } from "./service-core";
import { tutarYaziyla } from "./invoiceDesign";
import { addressLine } from "@/components/address";
import { WO_STATUS } from "@/components/ui";
import { buildServiceXml, sampleServiceData, type ServiceXmlData } from "./serviceDoc";
import { customXslt, companyLogoData, fillLogo } from "./einvoice/xsltData";
import { checkXslt } from "./einvoice/xsltCheck";
import { renderXslt } from "./xsltServer";
import { htmlToPdf } from "./pdfBrowser";

const TZ = "Europe/Istanbul";
const hm = (v: Date) => v.toLocaleTimeString("tr-TR", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false });
const day = (v: Date | null | undefined) => (v ? isoDate(v) : "");
const stamp = (v: Date | null | undefined) => (v ? `${isoDate(v)} ${hm(v)}` : "");
const phone = (p: string | null | undefined) => (p ? showPhone(p) : "");

/** Dosya adresindeki png / jpg'yi data: adresine çevirir (görüntüleyici başka adrese istek atmasın). 300 KB'tan büyüğü gömülmez. */
async function dataUri(url: string | null | undefined): Promise<string | null> {
  const buf = await logoBuffer(url);
  if (!buf || buf.length > 300_000) return null;
  return `data:${/\.png$/i.test(url ?? "") ? "image/png" : "image/jpeg"};base64,${buf.toString("base64")}`;
}

/** Firma bloğu (Ayarlar > Genel). */
export async function serviceFirma(): Promise<ServiceXmlData["firma"]> {
  const co = await companyInfo();
  return { unvan: co.name, adres: co.address, telefonlar: co.phones, epostalar: co.emails, web: co.website, vergi: co.tax, yasal: co.legal, logo: await dataUri(co.logo) };
}

/** İş emrinin servis fişi XML'i. Yetki denetimi çağıranda (canSee). */
export async function serviceXmlFor(id: string): Promise<{ xml: string; no: string } | null> {
  const wo = await db.workOrder.findUnique({
    where: { id },
    include: {
      customer: true, address: true, customerDevice: true, service: true, technician: true, partner: true, items: true,
      receivedBy: { select: { name: true } }, deliveredBy: { select: { name: true } },
      payments: { where: { reversedAt: null, method: { not: "OPEN" } } },
    },
  });
  if (!wo) return null;
  const paid = wo.payments.reduce((s, p) => s + n(p.amount), 0);
  const sub = costTotals(wo.items);
  const addr = (wo.address ?? wo.addressSnapshot) as { city?: string | null; district?: string | null } | null;
  const dev = wo.customerDevice;
  const total = n(wo.totalAmount);
  const data: ServiceXmlData = {
    firma: await serviceFirma(),
    fisNo: String(wo.orderNo),
    tarih: day(wo.doneAt ?? wo.scheduledAt ?? wo.createdAt),
    kayitTarihi: day(wo.createdAt),
    durum: { kod: wo.status, ad: WO_STATUS[wo.status] ?? wo.status },
    iptal: wo.status === "CANCELLED",
    hizmet: wo.service.name,
    talepTuru: { kod: wo.requestType, ad: REQUEST_TYPE[wo.requestType] ?? wo.requestType },
    oncelik: { kod: wo.priority, ad: PRIORITY[wo.priority] ?? wo.priority },
    musteri: {
      unvan: wo.customer.name, telefon: phone(wo.customer.phone), telefon2: phone(wo.customer.phone2), eposta: wo.customer.email ?? "",
      adres: addr ? addressLine(addr as never) : "", ilce: addr?.district ?? "", il: addr?.city ?? "",
      vergiDairesi: wo.customer.taxOffice ?? "", vergiNo: wo.customer.taxNumber ?? wo.customer.nationalId ?? "",
    },
    cihaz: dev ? { urunAdi: dev.label, marka: dev.brand ?? "", model: dev.model ?? "", seriNo: dev.serialNo ?? "", garantiBitis: FEATURES.cihazGaranti ? day(dev.warrantyEnd) : "" } : null,
    teknisyen: wo.technician?.name ?? "",
    musteriGrubu: wo.partner?.name ?? "",
    randevu: { baslangic: stamp(wo.appointmentAt), bitis: stamp(wo.appointmentEnd) },
    calisma: { baslama: stamp(wo.startedAt), bitis: stamp(wo.doneAt) },
    gelis: { tarih: day(wo.receivedAt), getiren: wo.receivedFrom ?? "", personel: wo.receivedBy?.name ?? "" },
    teslim: { tarih: day(wo.deliveredAt), teslimAlan: wo.deliveredTo ?? "", personel: wo.deliveredBy?.name ?? "" },
    garanti: FEATURES.cihazGaranti && wo.underWarranty,
    musteriAriza: wo.faultText ?? "",
    tespit: wo.diagnosis ?? "",
    ekParcalar: wo.accessories ?? "",
    aciklama: wo.description ?? "",
    teknisyenNotu: wo.closeNote ?? "",
    satirlar: wo.items.map((i) => {
      const k = i.costType ?? (i.kind === "PRODUCT" ? "PARCA" : "DIGER");
      return {
        ad: i.name, turKod: k, tur: COST_TYPE[k] ?? k, miktar: n(i.quantity), birimFiyat: n(i.unitPrice), tutar: Math.round(n(i.unitPrice) * n(i.quantity) * 100) / 100,
        garanti: FEATURES.cihazGaranti && i.warranty, seriNolar: (i.serials ?? "").split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean),
      };
    }),
    toplamlar: { parca: sub.PARCA, iscilik: sub.ISCILIK, ulasim: sub.ULASIM, diger: sub.DIGER, genel: total, tahsil: paid, kalan: Math.round((total - paid) * 100) / 100, yaziIle: tutarYaziyla(total) },
    imza: { ad: wo.signedName ?? "", tarih: stamp(wo.signedAt), resim: await dataUri(wo.signatureUrl) },
  };
  return { xml: buildServiceXml(data), no: String(wo.orderNo) };
}

/** Tasarım ekranındaki örnek servis fişi (saha / atölye). */
export async function sampleServiceXml(kind: string): Promise<string> {
  const d = sampleServiceData(kind, await serviceFirma());
  d.toplamlar.yaziIle = tutarYaziyla(d.toplamlar.genel);
  return buildServiceXml(d);
}

/** Servis fişinde kullanılan XSLT tasarımı (yoksa ya da güncel denetimden geçmiyorsa null: sabit servis formu kullanılır). */
export async function activeServiceXslt(): Promise<string | null> {
  const c = await customXslt("servis");
  return c && !checkXslt(c, "servis").errors.length ? fillLogo(c, await companyLogoData()) : null;
}

/** [2026-12-21] Servis fişinde XSLT tasarımı kullanılıyorsa iş emrinin tasarımla, sunucuda çizilmiş HTML'i (kod tarayıcıya gitmez).
 *  Tasarım yoksa null (hazır şablon: sabit form / sunucu PDF'i). Çizim hatası XsltRenderError olarak fırlar. */
export async function serviceDesignHtml(id: string): Promise<{ html: string; no: string } | null> {
  const xslt = await activeServiceXslt();
  if (!xslt) return null;
  const doc = await serviceXmlFor(id);
  if (!doc) return null;
  return { html: await renderXslt(doc.xml, xslt), no: doc.no };
}

/** [2026-12-21] Servis fişinin seçili XSLT tasarımıyla PDF dosyası (puppeteer, lib/pdfBrowser.ts).
 *  "tasarim-yok": servis fişinde tasarım kullanılmıyor (hazır şablonun PDF'i verilir). null: tasarım var ama PDF üretilemedi
 *  (tarayıcı yok / çizim hatası / süre); çağıran "Yazdır / PDF kaydet" sayfasına düşer. */
export async function serviceDesignPdf(id: string): Promise<{ buf: Buffer; no: string } | "tasarim-yok" | null> {
  if (!(await activeServiceXslt())) return "tasarim-yok";
  const h = await serviceDesignHtml(id).catch(() => null);
  if (!h) return null;
  const buf = await htmlToPdf(h.html);
  return buf ? { buf, no: h.no } : null;
}
