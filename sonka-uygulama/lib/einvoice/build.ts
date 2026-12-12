// Sonka faturasından sağlayıcıya gidecek ortak belge (OutInvoice). Tutarlar ekrandaki hesapla aynı (quoteCalc.lineCalc):
// satır net = miktar × fiyat × (1 − ind%), KDV net üzerinden. Satır indirimi satırda gösterilir; belge düzeyinde indirim yok.
import type { EinvKind, OutInvoice, OutLine, Party } from "./types";

const r2 = (v: number) => Math.round(v * 100) / 100;

export type BuildInput = {
  uuid: string;
  id: string | null;
  issueDate: Date;
  kind: EinvKind;
  scenario: "TEMEL" | "TICARI";
  type: "SATIS" | "IADE";
  supplier: Party;
  customer: Party;
  senderAlias?: string | null;
  receiverAlias?: string | null;
  lines: { name: string; code?: string | null; barcode?: string | null; quantity: number; unitPrice: number; vatRate: number; discountPct: number; unitCode?: string | null; unitName?: string | null }[];
  notes?: (string | null | undefined)[];
  docNo?: string | null;
  ref?: { id: string; date: Date } | null;
  zeroVat?: { code: string; reason: string } | null;
};

/** Vergi no yoksa e-Arşivde GİB'in nihai tüketici için kullandığı 11111111111 yazılır. */
export const ANON_TCKN = "11111111111";

export function buildOut(p: BuildInput): OutInvoice {
  const zero = p.zeroVat ?? { code: "351", reason: "KDV - İstisna Olmayan Diğer" };
  const lines: OutLine[] = p.lines.map((l) => {
    const gross0 = r2(l.quantity * l.unitPrice);
    const net = r2(l.quantity * l.unitPrice * (1 - (l.discountPct || 0) / 100));
    const vat = r2(net * l.vatRate / 100);
    return {
      name: l.name, code: l.code ?? null, barcode: l.barcode ?? null, quantity: l.quantity, unitCode: l.unitCode || "C62", unitName: l.unitName || "Adet",
      unitPrice: l.unitPrice, vatRate: l.vatRate, discountPct: l.discountPct || 0, discount: r2(gross0 - net), net, vat, gross: r2(net + vat),
      ...(l.vatRate === 0 ? { exemptionCode: zero.code, exemptionReason: zero.reason } : {}),
    };
  });
  const byRate = new Map<number, { base: number; amount: number }>();
  for (const l of lines) { const t = byRate.get(l.vatRate) ?? { base: 0, amount: 0 }; t.base = r2(t.base + l.net); t.amount = r2(t.amount + l.vat); byRate.set(l.vatRate, t); }
  const taxes = [...byRate.entries()].sort((a, b) => a[0] - b[0]).map(([rate, t]) => ({ rate, ...t, ...(rate === 0 ? { exemptionCode: zero.code, exemptionReason: zero.reason } : {}) }));
  const lineExtension = r2(lines.reduce((a, l) => a + l.net, 0));
  const vat = r2(lines.reduce((a, l) => a + l.vat, 0));
  const customer = { ...p.customer, vknTckn: (p.customer.vknTckn || "").replace(/\D/g, "") || ANON_TCKN };
  return {
    uuid: p.uuid, id: p.id, issueDate: p.issueDate, kind: p.kind,
    profile: p.kind === "EARSIV" ? "EARSIVFATURA" : p.scenario,
    typeCode: p.type, currency: "TRY",
    notes: [...(p.notes ?? []), p.docNo ? `Belge no: ${p.docNo}` : null].filter((x): x is string => !!x && !!x.trim()),
    supplier: p.supplier, customer, senderAlias: p.senderAlias ?? null, receiverAlias: p.kind === "EFATURA" ? p.receiverAlias ?? null : null,
    lines, taxes,
    totals: { lineExtension, allowance: 0, lineDiscount: r2(lines.reduce((a, l) => a + l.discount, 0)), taxExclusive: lineExtension, vat, taxInclusive: r2(lineExtension + vat), payable: r2(lineExtension + vat) },
    ref: p.ref ?? null, orderRef: p.docNo ?? null,
  };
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
