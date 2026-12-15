import { requirePerm } from "@/lib/auth";
import { buildOut } from "@/lib/einvoice/build";
import { buildUbl } from "@/lib/einvoice/ubl";
import { companyParty } from "@/lib/einvoice/manager";

export const runtime = "nodejs";

/** Örnek e-Arşiv UBL'i, kayıtlı tasarımın XSLT'siyle tarayıcıda açılır (şablonu denemek için). Gönderilmez, kaydedilmez. */
export async function GET() {
  await requirePerm("settings.general");
  const supplier = await companyParty().catch(() => null);
  const out = buildOut({
    uuid: "00000000-0000-4000-8000-000000000000", id: "ORN2026000000123", issueDate: new Date(), kind: "EARSIV", scenario: "TEMEL", type: "SATIS",
    supplier: supplier ?? { vknTckn: "1111111111", name: "Firma adı", taxOffice: "-", city: "İstanbul", district: "Kadıköy", country: "Türkiye" },
    customer: { vknTckn: "1234567890", name: "Örnek Müşteri Ltd. Şti.", taxOffice: "Kadıköy", street: "Örnek Mah. Deneme Sok.", buildingNo: "1", district: "Kadıköy", city: "İstanbul", country: "Türkiye" },
    senderAlias: null, receiverAlias: null,
    lines: [
      { name: "Su arıtma cihazı (5 aşamalı)", code: "SA-5", barcode: null, quantity: 1, unitPrice: 9500, vatRate: 20, discountPct: 5, unitCode: "C62", unitName: "Adet" },
      { name: "Yedek filtre seti", code: "FLT-SET", barcode: null, quantity: 2, unitPrice: 750, vatRate: 20, discountPct: 0, unitCode: "SET", unitName: "Set" },
      { name: "Kurulum hizmeti", code: null, barcode: null, quantity: 1, unitPrice: 600, vatRate: 20, discountPct: 0, unitCode: "HUR", unitName: "Saat" },
    ],
    notes: ["Kurulum ve ilk filtre değişimi dahildir."], docNo: "S-000123",
    zeroVat: { code: "351", reason: "" }, currency: "TRY", fxRate: null, discountPct: null, discountAmount: null,
    payment: null, export: null, ref: null,
  });
  const xml = buildUbl(out).replace('<?xml version="1.0" encoding="UTF-8"?>', '<?xml version="1.0" encoding="UTF-8"?><?xml-stylesheet type="text/xsl" href="/ayarlar/fatura-tasarimi/xslt?goster=1"?>');
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "private, no-store" } });
}
