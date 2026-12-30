// Gelen e-Faturanın UBL XML'inden alış taslağına satır çıkarır. Yalnız okur; hiçbir şeyi değiştirmez.
// Okunanlar: para birimi ve kur, her satırın adı, miktarı, birim fiyatı, satır iskontosu, KDV oranı, istisna kodu, tevkifat kodu.
import { blocks, text, textAt } from "./xml";
import type { InvLine } from "../invoiceCalc";
import { UNIT_NAME } from "./unitCodes";

// eski kısa adlar kalır; listedeki diğer kodlar (Koli, Torba, Rulo...) Türkçe adıyla
const UNIT: Record<string, string> = { ...UNIT_NAME, C62: "Adet", NIU: "Adet", KGM: "kg", GRM: "g", LTR: "lt", MTR: "m", MTK: "m²", MTQ: "m³", HUR: "Saat", DAY: "Gün", MON: "Ay", SET: "Set", PA: "Paket", BX: "Kutu" };
const num = (s: string | null | undefined) => { const v = Number(String(s ?? "").trim()); return Number.isFinite(v) ? v : 0; };

export type ParsedIncoming = { currency: string; fxRate: number | null; lines: InvLine[]; payable: number | null };

export function parseIncomingUbl(xml: string): ParsedIncoming {
  const currency = (text(xml, "DocumentCurrencyCode") ?? "TRY").toUpperCase().replace("TL", "TRY").slice(0, 3);
  const rate = num(textAt(xml, "PricingExchangeRate/CalculationRate"));
  const lines: InvLine[] = [];
  for (const b of blocks(xml, "InvoiceLine")) {
    const x = b.inner;
    const q = blocks(x, "InvoicedQuantity")[0];
    const quantity = num(q?.inner) || 1;
    const price = num(textAt(x, "Price/PriceAmount"));
    const ext = num(text(x, "LineExtensionAmount"));
    // satır iskontosu: AllowanceCharge (ChargeIndicator=false) oranı ya da tutarı
    let discountPct = 0;
    const ac = blocks(x, "AllowanceCharge").find((a) => (text(a.inner, "ChargeIndicator") ?? "false") === "false");
    if (ac) {
      const f = num(text(ac.inner, "MultiplierFactorNumeric"));
      const amt = num(text(ac.inner, "Amount"));
      discountPct = f > 0 ? f * 100 : price * quantity > 0 ? (amt / (price * quantity)) * 100 : 0;
    }
    const unitPrice = price || (quantity ? ext / quantity : 0);
    const tax = blocks(x, "TaxTotal")[0]?.inner ?? "";
    const vatRate = Math.round(num(text(tax, "Percent")));
    const exemptionCode = text(tax, "TaxExemptionReasonCode");
    const wht = blocks(x, "WithholdingTaxTotal")[0]?.inner ?? "";
    const withholdingCode = wht ? textAt(wht, "TaxScheme/TaxTypeCode") : null;
    lines.push({
      productId: null, name: (textAt(x, "Item/Name") ?? "Kalem").slice(0, 200), quantity, unit: UNIT[q?.attrs.unitCode ?? ""] ?? null,
      unitPrice: Math.round(unitPrice * 10000) / 10000, vatRate, discountPct: Math.round(Math.min(100, Math.max(0, discountPct)) * 100) / 100,
      exemptionCode: vatRate === 0 ? exemptionCode : null, withholdingCode: vatRate > 0 ? withholdingCode : null,
    });
  }
  const payable = textAt(xml, "LegalMonetaryTotal/PayableAmount");
  return { currency, fxRate: currency !== "TRY" && rate > 0 ? rate : null, lines, payable: payable == null ? null : num(payable) };
}
