import { db } from "@/lib/db";
import { getSetting } from "@/lib/settings";

/** Vergi dairesi kutuları için seçim listesi (<input list="vergi-daireleri">): müşterilerde, faturalarda ve firma ayarında daha önce yazılan daireler. Serbest yazım da açık kalır. */
export async function TaxOfficeList() {
  const [cs, inv, own] = await Promise.all([
    db.customer.findMany({ where: { taxOffice: { not: null } }, distinct: ["taxOffice"], select: { taxOffice: true }, take: 2000 }),
    db.invoice.findMany({ where: { buyerTaxOffice: { not: null } }, distinct: ["buyerTaxOffice"], select: { buyerTaxOffice: true }, take: 2000 }),
    getSetting<string>("companyTaxOffice", ""),
  ]);
  const norm = (s: string) => s.trim().replace(/\s+/g, " ");
  const seen = new Map<string, string>();
  for (const v of [own, ...cs.map((c) => c.taxOffice ?? ""), ...inv.map((i) => i.buyerTaxOffice ?? "")]) {
    const t = norm(v);
    if (t.length >= 2 && !seen.has(t.toLocaleLowerCase("tr"))) seen.set(t.toLocaleLowerCase("tr"), t);
  }
  const list = [...seen.values()].sort((a, b) => a.localeCompare(b, "tr"));
  return <datalist id="vergi-daireleri">{list.map((t) => <option key={t} value={t} />)}</datalist>;
}
