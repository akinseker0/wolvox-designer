// Satış raporu: sayfa, Excel ve PDF aynı süzgeç ve aynı tabloyu kullanır.
import "server-only";
import { dateRange } from "@/lib/range";
import { d, qty as fq, tl } from "@/lib/format";
import {
  salesLines, totals, byProduct, byCategory, byBrand, byCustomer, byGroup, bySource, monthly, monthKeys, monthLabel, marginPct,
  SOURCE_LABEL, type Agg, type SalesFilter, type SalesSource,
} from "@/lib/salesReport";

export const TABS: [string, string][] = [
  ["ozet", "Özet"], ["urun", "Ürün ve hizmet"], ["kategori", "Kategori"], ["marka", "Marka"], ["musteri", "Müşteri"],
  ["grup", "Müşteri grubu"], ["aylik", "Aylık analiz"], ["satirlar", "Satırlar"],
];
export const FILTER_KEYS = ["bas", "bit", "kaynak", "belge", "mgrup", "ok1", "ok2", "ok3", "kat", "marka", "tur", "q", "musteri", "urun", "seviye", "satir", "olcu"] as const;
export type SP = Partial<Record<(typeof FILTER_KEYS)[number] | "tab", string>>;

/** Tablo tanımı: sayısal hücreler sayı, metin hücreler metin; sayfa ve dışa aktarma aynı tanımdan çizer. */
export type Col = { h: string; num?: "tl" | "qty" | "pct" | "int"; w?: number };
export type Row = { cells: (string | number | null)[]; href?: string; drill?: Record<string, string>; sub?: string };
export type Report = { title: string; cols: Col[]; rows: Row[]; foot?: (string | number | null)[]; note?: string };

export function readSp(sp: SP | URLSearchParams): SP {
  const get = (k: string) => (sp instanceof URLSearchParams ? sp.get(k) : (sp as Record<string, string | undefined>)[k]) ?? undefined;
  const out: SP = {};
  for (const k of [...FILTER_KEYS, "tab"] as const) { const v = get(k)?.trim(); if (v) out[k] = v.slice(0, 120); }
  return out;
}

export function filterOf(sp: SP) {
  const r = dateRange(sp.bas, sp.bit);
  const kaynak = sp.kaynak && sp.kaynak in SOURCE_LABEL ? (sp.kaynak as SalesSource) : null;
  const f: SalesFilter = {
    from: r.from, to: r.to, kaynak, belge: sp.belge === "SATIS" || sp.belge === "IADE" ? sp.belge : null, mgrup: sp.mgrup, ok1: sp.ok1, ok2: sp.ok2, ok3: sp.ok3, kat: sp.kat, marka: sp.marka,
    tur: sp.tur === "URUN" || sp.tur === "HIZMET" ? sp.tur : null, q: sp.q, musteri: sp.musteri, urun: sp.urun,
  };
  return { f, r };
}

const pctOf = (x: number, total: number) => (Math.abs(total) > 0.004 ? Math.round((x / total) * 1000) / 10 : null);

/** Bir sekmenin tablosu. profit: maliyet ve kâr sütunları (reports.salesProfit). */
export async function buildReport(sp: SP, profit: boolean) {
  const { f, r } = filterOf(sp);
  const data = await salesLines(f);
  const t = totals(data.lines);
  const tab = TABS.some(([k]) => k === sp.tab) ? sp.tab! : "ozet";
  const money = (h: string): Col => ({ h, num: "tl" });
  // Miktar yalnız ürün sekmelerinde: müşteri, grup ve kaynakta farklı birimler (adet, metre, saat) toplanmasın
  const withQty = tab === "urun" || tab === "kategori" || tab === "marka";
  const aggCols = (first: string, docs = "Fatura"): Col[] => [
    { h: first }, { h: docs, num: "int" }, ...(withQty ? [{ h: "Miktar", num: "qty" } as Col] : []), money("Satış (KDV hariç)"), money("KDV dahil"),
    ...(profit ? [money("Maliyet"), money("Brüt kâr"), { h: "Kâr %", num: "pct" } as Col] : []), { h: "Pay %", num: "pct" },
  ];
  const aggRow = (a: Agg): Row => ({
    cells: [a.name, a.docs, ...(withQty ? [a.qty] : []), a.net, a.gross, ...(profit ? [a.cost, Math.round((a.net - a.cost) * 100) / 100, marginPct(a)] : []), pctOf(a.net, t.net)],
    href: a.href, drill: a.drill, sub: [a.sub, profit && a.missing ? `${a.missing} satırda maliyet yok` : null].filter(Boolean).join(" · ") || undefined,
  });
  const aggFoot = (rows: Agg[]) => ["Toplam", t.docs, ...(withQty ? [null] : []), t.net, t.gross, ...(profit ? [t.cost, t.profit, t.rate] : []), rows.length ? 100 : null];
  const agg = (title: string, first: string, rows: Agg[], note?: string): Report => ({ title, cols: aggCols(first), rows: rows.map(aggRow), foot: aggFoot(rows), note });

  let rep: Report;
  if (tab === "urun") rep = agg("Ürün ve hizmete göre satış", "Ürün / hizmet", byProduct(data), "Miktar iade faturalarında eksi sayılır. Ürün adına tıklayınca o ürünün fatura satırları açılır.");
  else if (tab === "kategori") rep = agg("Kategoriye göre satış", "Kategori", byCategory(data));
  else if (tab === "marka") rep = agg("Markaya göre satış (yalnız ürünler)", "Marka", byBrand(data));
  else if (tab === "musteri") rep = agg("Müşteriye göre satış", "Müşteri", byCustomer(data));
  else if (tab === "grup") {
    const lv = sp.seviye === "2" ? 2 : sp.seviye === "3" ? 3 : 1;
    rep = agg(`Müşteri grubuna göre satış (${lv === 1 ? "grup" : lv === 2 ? "ara grup" : "alt grup"})`, "Müşteri grubu", byGroup(data, lv), "Müşteri grupları Müşteriler > Müşteri grupları ekranında tanımlanır; müşteri seçilmeden yapılan satışlar ve grupsuz müşteriler ayrı satırdadır.");
  } else if (tab === "aylik") {
    const months = monthKeys(f.from, f.to);
    const rowsBy = sp.satir === "musteri" || sp.satir === "grup" || sp.satir === "kategori" ? sp.satir : "urun";
    const measure = sp.olcu === "qty" || sp.olcu === "gross" || (sp.olcu === "kar" && profit) ? sp.olcu : "net";
    if (months.length > 24) {
      rep = { title: "Aylık analiz", cols: [{ h: "" }], rows: [], note: "Aylık analiz en çok 24 ay gösterir; tarih aralığını daraltın." };
    } else {
      const m = monthly(data, rowsBy, measure, months);
      const kind: Col["num"] = measure === "qty" ? "qty" : "tl";
      const firstH = rowsBy === "urun" ? "Ürün / hizmet" : rowsBy === "musteri" ? "Müşteri" : rowsBy === "grup" ? "Müşteri grubu" : "Kategori";
      rep = {
        title: `Aylık ${measure === "qty" ? "miktar" : measure === "gross" ? "satış (KDV dahil)" : measure === "kar" ? "brüt kâr" : "satış (KDV hariç)"}`,
        cols: [{ h: firstH }, ...months.map((k) => ({ h: monthLabel(k), num: kind })), { h: "Toplam", num: kind }],
        rows: m.rows.map((x) => ({ cells: [x.name, ...x.cells.map((v) => v || null), x.total], drill: x.drill, sub: x.sub || undefined })),
        foot: ["Toplam", ...m.totals, m.total],
        note: measure === "qty" ? "Miktarlar farklı birimlerde olabilir (adet, metre, saat); satır toplamı aynı ürün ya da hizmet içindir." : "Her ay o ayın satışıdır; boş hücre o ay satış olmadığını gösterir.",
      };
    }
  } else if (tab === "satirlar") {
    const MAX = 3000;
    const lines = data.lines;
    rep = {
      title: "Fatura satırları",
      cols: [{ h: "Tarih" }, { h: "Kaynak" }, { h: "Fatura" }, { h: "Müşteri" }, { h: "Ürün / hizmet" }, { h: "Miktar", num: "qty" }, money("Satış (KDV hariç)"), money("KDV dahil"), ...(profit ? [money("Maliyet"), money("Brüt kâr")] : [])],
      rows: lines.slice(0, MAX).map((l) => ({
        cells: [d(l.date), SOURCE_LABEL[l.source] + (l.isReturn ? " (iade)" : ""), l.docNo, l.customerName, l.itemName, Math.round(l.qty * 1000) / 1000, Math.round(l.net * 100) / 100, Math.round(l.gross * 100) / 100, ...(profit ? [l.costKnown ? Math.round(l.cost * 100) / 100 : null, l.costKnown ? Math.round((l.net - l.cost) * 100) / 100 : null] : [])],
        href: l.href,
      })),
      foot: ["Toplam", null, null, null, `${lines.length} satır`, null, t.net, t.gross, ...(profit ? [t.cost, t.profit] : [])],
      note: lines.length > MAX ? `İlk ${MAX} satır gösteriliyor; hepsi için süzgeci daraltın ya da Excel'e aktarın.` : undefined,
    };
  } else {
    rep = agg("Faturadaki satırların kaynağına göre", "Kaynak", bySource(data), "Yalnız kesilen satış ve iade faturaları sayılır; faturası kesilmemiş iş, mağaza satışı ve proje kalemi burada yoktur (Muhasebe > Bekleyenler'de görünür).");
  }
  return { tab, rep, totals: t, data, range: r, f, lines: data.lines };
}

/** Excel / PDF için tüm satırlar (satırlar sekmesinde sınır yok). */
export async function exportRows(sp: SP, profit: boolean) {
  const b = await buildReport(sp, profit);
  if (b.tab !== "satirlar") return b;
  const rows: Row[] = b.lines.map((l) => ({ cells: [d(l.date), SOURCE_LABEL[l.source] + (l.isReturn ? " (iade)" : ""), l.docNo, l.customerName, l.itemName, Math.round(l.qty * 1000) / 1000, Math.round(l.net * 100) / 100, Math.round(l.gross * 100) / 100, ...(profit ? [l.costKnown ? Math.round(l.cost * 100) / 100 : null, l.costKnown ? Math.round((l.net - l.cost) * 100) / 100 : null] : [])] }));
  return { ...b, rep: { ...b.rep, rows, note: undefined } };
}

export function qsOf(sp: SP, over: Record<string, string | undefined> = {}) {
  const o: Record<string, string> = {};
  for (const [k, v] of Object.entries({ ...sp, ...over })) if (v) o[k] = v;
  return new URLSearchParams(o).toString();
}

/** Hücre biçimi (sayfa ve PDF). */
export const fmt = (v: string | number | null, c: Col) => {
  if (v == null || v === "") return "";
  if (typeof v === "string") return v;
  if (c.num === "tl") return tl(v);
  if (c.num === "pct") return `%${v.toLocaleString("tr-TR")}`;
  if (c.num === "qty") return fq(v);
  return String(v);
};
