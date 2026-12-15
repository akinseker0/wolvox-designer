import "server-only";
import { db } from "./db";
import { n } from "./format";
import { addDays } from "./finance";

/** KDV raporu: dönemdeki kesilmiş / işlenmiş faturaların satırları (TL), yön × oran. İade ve alış iadesi eksi yazılır.
 *  Satış: GİDEN satış faturaları (SATIS, ISTISNA, TEVKIFAT, IHRAC...) − satış iadeleri. Alış: ALIS + MASRAF − ALIS_IADE.
 *  Tevkifat: satışta alıcının ödeyeceği, alışta firmanın vergi dairesine ödeyeceği KDV (2 no'lu beyanname). Gelen e-Fatura kutusundaki
 *  (alış olarak işlenmemiş) faturalar sayılmaz. */
export async function vatReport(bas: string, bit: string) {
  const from = new Date(`${bas}T00:00:00+03:00`), to = addDays(new Date(`${bit}T00:00:00+03:00`), 1);
  const lines = await db.invoiceLine.findMany({
    where: { invoice: { status: "SENT", issuedAt: { gte: from, lt: to }, OR: [{ direction: "GIDEN", docType: null }, { docType: { in: ["ALIS", "ALIS_IADE", "MASRAF"] } }] } },
    select: { vatRate: true, net: true, vat: true, withholdingAmount: true, exemptionCode: true, invoice: { select: { direction: true, docType: true, type: true } } },
  });
  type Row = { side: "SATIS" | "ALIS"; rate: number; base: number; vat: number; withholding: number; count: number };
  const map = new Map<string, Row>();
  const exempt = new Map<string, { side: string; code: string; base: number }>();
  for (const l of lines) {
    const inv = l.invoice;
    const side = inv.docType ? "ALIS" : "SATIS";
    const sign = (side === "SATIS" && inv.type === "IADE") || inv.docType === "ALIS_IADE" ? -1 : 1;
    const key = `${side}:${l.vatRate}`;
    const r = map.get(key) ?? { side, rate: l.vatRate, base: 0, vat: 0, withholding: 0, count: 0 };
    r.base += sign * n(l.net); r.vat += sign * n(l.vat); r.withholding += sign * n(l.withholdingAmount); r.count++;
    map.set(key, r);
    if (l.exemptionCode) {
      const k = `${side}:${l.exemptionCode}`;
      const e = exempt.get(k) ?? { side, code: l.exemptionCode, base: 0 };
      e.base += sign * n(l.net);
      exempt.set(k, e);
    }
  }
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const rows = [...map.values()].map((r) => ({ ...r, base: r2(r.base), vat: r2(r.vat), withholding: r2(r.withholding) })).sort((a, b) => a.side.localeCompare(b.side) || a.rate - b.rate);
  const sum = (side: string, k: "base" | "vat" | "withholding") => r2(rows.filter((r) => r.side === side).reduce((a, r) => a + r[k], 0));
  const sales = { base: sum("SATIS", "base"), vat: sum("SATIS", "vat"), withholding: sum("SATIS", "withholding") };
  const purch = { base: sum("ALIS", "base"), vat: sum("ALIS", "vat"), withholding: sum("ALIS", "withholding") };
  // Hesaplanan KDV (alıcının tevkif ettiği düşülür) − indirilecek KDV (tamamı; tevkif edilen kısmı firma 2 no'lu beyanla öder)
  const payable = r2(sales.vat - sales.withholding - purch.vat);
  return { rows, exempt: [...exempt.values()].map((e) => ({ ...e, base: r2(e.base) })), sales, purch, payable };
}
