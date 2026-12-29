import { requirePerm } from "@/lib/auth";
import { FEATURES } from "@/lib/features";
import { d, tl } from "@/lib/format";
import { karZarar } from "@/lib/profit";
import { dateRange } from "@/lib/range";
import { sheetResponse } from "@/lib/csv";

const f = (v: number) => Math.round(v * 100) / 100;
export async function GET(req: Request) {
  await requirePerm("finance.export");
  await requirePerm("finance.reports");
  const q = new URL(req.url).searchParams;
  const r = dateRange(q.get("bas"), q.get("bit"));
  const p = await karZarar(r.from, r.to);
  const head = ["Tarih", "Tür", "No", "Müşteri", ...(FEATURES.partner ? ["Müşteri grubu"] : []), "Servis türü / ürün", "Ciro (KDV hariç)", "Maliyet", "Hakediş", "Prim", "Net"];
  const rows = p.rows.map((x) => [d(x.at), x.kind === "WO" ? "Servis" : x.kind === "IADE" ? "İade faturası" : "Satış", x.kind === "IADE" ? x.docNo ?? "" : x.no, x.customer, ...(FEATURES.partner ? [x.group] : []), x.service, f(x.revenue), f(x.cost), f(x.earning), f(x.bonus), f(x.net)]);
  // [2026-12-29] Altta sayfadaki akış (Ürün kârı ve Net kâr): satır adı ilk sütunda, tutar Net sütununda. Önce satırların toplamı,
  // sonra boş satır; böylece otomatik Toplam satırı eklenmez ve özet satırları toplanmaz.
  const sum = (k: "revenue" | "cost" | "earning" | "bonus" | "net") => f(p.rows.reduce((a, x) => a + x[k], 0));
  const blank = head.map(() => "");
  const line = (label: string, v: number) => { const row: (string | number)[] = [...blank]; row[0] = label; row[head.length - 1] = f(v); return row; };
  const totalRow: (string | number)[] = [...blank];
  totalRow[0] = "Toplam"; totalRow[head.length - 5] = sum("revenue"); totalRow[head.length - 4] = sum("cost"); totalRow[head.length - 3] = sum("earning"); totalRow[head.length - 2] = sum("bonus"); totalRow[head.length - 1] = sum("net");
  const flow = [
    line(`Satış (KDV hariç) · KDV dahil ${tl(p.productGross)}`, p.productNet),
    ...(p.returnNet ? [line("− İadeler", -p.returnNet)] : []),
    line("− Ürün maliyeti", p.productCost),
    line("= Ürün kârı", p.productProfit),
    line("+ İşçilik ve hizmet geliri", p.serviceNet),
    ...(p.externalCost ? [line("− Dış servis", p.externalCost)] : []),
    line("− Personel hakedişi", p.earning),
    ...(p.bonus ? [line("− Satıcı primi", p.bonus)] : []),
    ...(p.project.count ? [line(`+ Proje kârı (${p.project.count} proje)`, p.project.amount)] : []),
    ...(p.otherIncome ? [line("+ Diğer gelirler", p.otherIncome)] : []),
    ...(p.expenses.masraf ? [line("− Masraf faturaları", p.expenses.masraf)] : []),
    ...(p.expenses.ledger ? [line("− Gelir / gider listesindeki giderler", p.expenses.ledger)] : []),
    ...(p.expenses.staff ? [line("− Personel maaşı, prim ve SGK", p.expenses.staff)] : []),
    ...(p.expenses.bank ? [line("− Banka masrafı ve faiz", p.expenses.bank)] : []),
    line("= Net kâr", p.net),
  ];
  return sheetResponse(`kar-zarar-${r.bas}-${r.bit}.csv`, head, [...rows, ...(rows.length ? [totalRow] : []), blank, ...flow], { count: rows.length, noTotal: true });
}
