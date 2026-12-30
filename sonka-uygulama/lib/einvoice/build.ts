// Sonka faturasından sağlayıcıya gidecek ortak belge (OutInvoice). Tutarlar ekrandaki hesapla aynı (lib/invoiceCalc.ts invCalc):
// satır tutarı = miktar × fiyat × (1 − ind%); genel iskonto satırlara KDV hariç tutarları oranında dağıtılır ve satır
// indirimine eklenir (UBL'de satırın AllowanceCharge'ı); KDV iskontolu matrah üzerinden; tevkifat = KDV × oran;
// ödenecek = KDV dahil toplam − tevkifat. Döviz faturasında tutarlar döviz cinsinden, kur PricingExchangeRate'te.
import { invCalc } from "../invoiceCalc";
import { tutarYaziyla } from "../invoiceDesign";
import type { EinvKind, ExportOut, OutInvoice, OutLine, Party } from "./types";
import { EARSIV_ELEKTRONIK, INTERNET_IBARE, internetRows, type SaleInfo } from "../saleInfo";

const r2 = (v: number) => Math.round(v * 100) / 100;

export type BuildInput = {
  uuid: string;
  id: string | null;
  issueDate: Date;
  kind: EinvKind;
  scenario: "TEMEL" | "TICARI";
  /** Sonka fatura tipi: SATIS, IADE, TEVKIFAT, ISTISNA, IHRAC_KAYITLI, IHRACAT */
  type: string;
  supplier: Party;
  customer: Party;
  senderAlias?: string | null;
  receiverAlias?: string | null;
  lines: {
    name: string; code?: string | null; barcode?: string | null; quantity: number; unitPrice: number; vatRate: number; discountPct: number; unitCode?: string | null; unitName?: string | null;
    exemptionCode?: string | null; exemptionReason?: string | null; withholdingCode?: string | null; withholdingName?: string | null; withholdingRate?: number | null; gtip?: string | null;
  }[];
  notes?: (string | null | undefined)[];
  /** [2026-12-29] "Yalnız …" (tutar yazıyla) nota yazılsın: entegratörün PDF'inde de görünür */
  words?: boolean;
  docNo?: string | null;
  ref?: { id: string; date: Date } | null;
  despatch?: { id: string; date: Date }[];
  zeroVat?: { code: string; reason: string } | null; // satırda istisna kodu yoksa KDV %0 için
  currency?: string | null;
  fxRate?: number | null;
  discountPct?: number | null;
  discountAmount?: number | null;
  payment?: { iban: string; currency: string; dueDate?: Date | null } | null;
  export?: ExportOut | null;
  saleInfo?: SaleInfo | null;
};

/** Vergi no yoksa e-Arşivde GİB'in nihai tüketici için kullandığı 11111111111 yazılır. */
export const ANON_TCKN = "11111111111";

/** İhracat faturasında alıcı Gümrük (GTB); asıl yabancı alıcı BuyerCustomerParty'de. Doğrulanmadı: GİB kılavuzuna göre yazıldı. */
export const GTB_PARTY: Party = { vknTckn: "1460415308", name: "Gümrük ve Ticaret Bakanlığı Gümrükler Genel Müdürlüğü- Bilgi İşlem Dairesi Başkanlığı", taxOffice: "Ulus", district: "Ulus", city: "Ankara", country: "Türkiye" };

export const TYPE_CODE: Record<string, OutInvoice["typeCode"]> = { SATIS: "SATIS", IADE: "IADE", TEVKIFAT: "TEVKIFAT", ISTISNA: "ISTISNA", IHRAC_KAYITLI: "IHRACKAYITLI", IHRACAT: "ISTISNA" };

export function buildOut(p: BuildInput): OutInvoice {
  const zero = p.zeroVat ?? { code: "351", reason: "KDV - İstisna Olmayan Diğer" };
  const c = invCalc(p.lines.map((l) => ({ ...l, withholdingRate: l.withholdingCode ? l.withholdingRate ?? 0 : 0 })), { discountPct: p.discountPct, discountAmount: p.discountAmount });
  const lines: OutLine[] = p.lines.map((l, i) => {
    const r = c.rows[i];
    const gross0 = r2(l.quantity * l.unitPrice);
    // [2026-12-29] GİB Schematron: KDV tutarı 0 olan her KDV satırında istisna sebebi olmalı (oranı 0 olmasa da, örn. bedelsiz satır)
    const noVat = l.vatRate === 0 || r.vat === 0;
    const exCode = noVat ? l.exemptionCode || zero.code : null;
    const exReason = noVat ? (l.exemptionCode ? l.exemptionReason ?? null : zero.reason) : null;
    return {
      name: l.name, code: l.code ?? null, barcode: l.barcode ?? null, quantity: l.quantity, unitCode: l.unitCode || "C62", unitName: l.unitName || "Adet",
      unitPrice: l.unitPrice, vatRate: l.vatRate, discountPct: gross0 > 0 ? r2(((gross0 - r.net) / gross0) * 100) : 0, discount: r2(gross0 - r.net), net: r.net, vat: r.vat, gross: r.gross,
      ...(exCode ? { exemptionCode: exCode, exemptionReason: exReason } : {}),
      ...(l.withholdingCode && r.withholding > 0 ? { withholdingCode: l.withholdingCode, withholdingName: l.withholdingName ?? null, withholdingRate: l.withholdingRate ?? 0, withholding: r.withholding } : {}),
      gtip: l.gtip ?? null,
    };
  });
  // KDV özeti: oran ve istisna koduna göre
  const byKey = new Map<string, { rate: number; base: number; amount: number; exemptionCode?: string | null; exemptionReason?: string | null }>();
  for (const l of lines) {
    const k = `${l.vatRate}|${l.exemptionCode ?? ""}`;
    const t = byKey.get(k) ?? { rate: l.vatRate, base: 0, amount: 0, ...(l.exemptionCode ? { exemptionCode: l.exemptionCode, exemptionReason: l.exemptionReason ?? null } : {}) };
    t.base = r2(t.base + l.net); t.amount = r2(t.amount + l.vat); byKey.set(k, t);
  }
  const taxes = [...byKey.values()].sort((a, b) => a.rate - b.rate || String(a.exemptionCode).localeCompare(String(b.exemptionCode)));
  const byWh = new Map<string, { code: string; name: string | null; rate: number; base: number; amount: number }>();
  for (const l of lines) if (l.withholdingCode) {
    const t = byWh.get(l.withholdingCode) ?? { code: l.withholdingCode, name: l.withholdingName ?? null, rate: l.withholdingRate ?? 0, base: 0, amount: 0 };
    t.base = r2(t.base + l.vat); t.amount = r2(t.amount + (l.withholding ?? 0)); byWh.set(l.withholdingCode, t);
  }
  const lineExtension = r2(lines.reduce((a, l) => a + l.net, 0));
  const vat = r2(lines.reduce((a, l) => a + l.vat, 0));
  const withholding = r2(lines.reduce((a, l) => a + (l.withholding ?? 0), 0));
  const exp = p.type === "IHRACAT" ? p.export ?? null : null;
  // İhracatta alıcı GTB, yabancı alıcı export.buyer'da
  const customer = exp ? GTB_PARTY : { ...p.customer, vknTckn: (p.customer.vknTckn || "").replace(/\D/g, "") || ANON_TCKN };
  const currency = (p.currency || "TRY").toUpperCase();
  const internet = exp ? null : p.saleInfo?.internet ?? null;
  return {
    uuid: p.uuid, id: p.id, issueDate: p.issueDate, kind: p.kind,
    // [2026-12-30] GİB: IADE faturası TICARIFATURA olamaz, TEMELFATURA gider (Ayarlar'da senaryo Ticari olsa da)
    profile: exp ? "IHRACAT" : p.kind === "EARSIV" ? "EARSIVFATURA" : p.type === "IADE" ? "TEMEL" : p.scenario,
    typeCode: TYPE_CODE[p.type] ?? "SATIS", currency, fxRate: currency === "TRY" ? null : p.fxRate ?? null,
    notes: [...(p.notes ?? []), p.docNo ? `Belge no: ${p.docNo}` : null, ...(exp ? [] : saleNotes(p.saleInfo, p.kind)), p.words ? tutarYaziyla(r2(lineExtension + vat - withholding), currency) : null].filter((x): x is string => !!x && !!x.trim()),
    supplier: internet ? { ...p.supplier, website: internet.web } : p.supplier, customer, senderAlias: p.senderAlias ?? null, receiverAlias: p.kind === "EFATURA" ? p.receiverAlias ?? null : null,
    lines, taxes, withholdings: [...byWh.values()], generalDiscount: c.discount,
    totals: { lineExtension, allowance: 0, lineDiscount: r2(lines.reduce((a, l) => a + l.discount, 0)), taxExclusive: lineExtension, vat, taxInclusive: r2(lineExtension + vat), withholding, payable: r2(lineExtension + vat - withholding) },
    ref: p.ref ?? null, orderRef: p.docNo ?? null, despatch: p.despatch ?? [],
    payment: p.payment ?? null, export: exp,
    internet, sendMethod: exp ? null : p.saleInfo?.send ?? null,
  };
}

/** İnternet satışı ve elektronik iletim ibareleri faturanın notlarına da yazılır; böylece entegratörün kendi görünümünde de
 *  çıkar (doğrulanmadı: entegratör bu ibareleri kendisi de ekliyorsa iki kez görünebilir, test ortamında bakılmalı). */
export function saleNotes(si: SaleInfo | null | undefined, kind: EinvKind): string[] {
  if (!si) return [];
  const out: string[] = [];
  if (si.internet) out.push(INTERNET_IBARE, internetRows(si.internet).map(([k, v]) => `${k}: ${v}`).join(" · "));
  if (kind === "EARSIV" && si.send === "ELEKTRONIK") out.push(EARSIV_ELEKTRONIK);
  return out;
}

/** Faturada tek metin olarak saklanan alıcı adresinden il / ilçe: adres "..., İlçe / İl" biçiminde yazılıyor. */
export function splitAddress(addr: string | null | undefined): Pick<Party, "street" | "district" | "city"> {
  const a = (addr ?? "").trim();
  const i = a.lastIndexOf(", ");
  const tail = i >= 0 ? a.slice(i + 2) : a;
  const m = tail.match(/^(.+?)\s*\/\s*(.+)$/);
  if (m) return { street: i >= 0 ? a.slice(0, i) : null, district: m[1].trim(), city: m[2].trim() };
  return { street: a || null, district: null, city: null };
}
