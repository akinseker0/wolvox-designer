import "server-only";
import writeXlsxFile, { type Row, type Cell } from "write-excel-file/node";
import { getSetting } from "./settings";

type V = string | number | null | undefined;
/** noTotal: rapor kendi ara / dip toplamlarını veriyor; otomatik Toplam satırı eklenmez (bölümlü raporlar).
 *  count: kayıt sayısı (altta özet satırları olan raporda özet satırları sayılmasın). */
type Opts = { title?: string; info?: string[]; plain?: boolean; noTotal?: boolean; count?: number };

// [Müşteri isteği, 2026-12-22] Bütün Excel dışa aktarımları tek rapor şablonuyla çıkar:
// üstte firma adı, rapor adı, tarih aralığı / dönem, oluşturma tarihi ve kayıt sayısı; kalın, renkli ve sabitlenmiş başlık satırı;
// otomatik süzgeç; tarih ve para biçimleri; tutar sütunlarında en altta Toplam satırı. Toplu yükleme şablonları (ornek-*) düz kalır.
const TITLES: [string, string][] = [
  ["cek-senet-raporu", "Çek / senet raporu"], ["cek-senet", "Çek / senet listesi"], ["depo-hareketleri", "Depo hareketleri"],
  ["filtre-degisimi", "Filtre değişim takibi"], ["garanti-bitisi", "Garanti bitişi"], ["gorevler", "Görevler ve hatırlatmalar"],
  ["is-yuku", "Personel iş yükü raporu"], ["musteriler", "Müşteriler"], ["partner-stogu", "Partner stoğu"], ["periyodik-bakim", "Periyodik servis"],
  ["stok-durumu", "Stok durumu"], ["stok-hareketleri", "Stok hareketleri"], ["alis-faturalari", "Alış faturaları"], ["banka-masraf", "Banka masrafları"],
  ["cari-bakiye", "Cari hesap bakiyeleri"], ["cari-vade", "Vade takibi"], ["cari-yaslandirma", "Cari yaşlandırma"], ["faturalar", "Satış faturaları"],
  ["fiyat-listesi", "Fiyat listesi"], ["gelir-gider", "Gelir / gider raporu"], ["gunluk-kasa", "Günlük kasa raporu"], ["hakedisler", "Personel hakedişleri"],
  ["is-emirleri", "Servisler"], ["kar-zarar", "Kâr / zarar"], ["kdv-raporu", "KDV raporu"], ["kredi-karti-hareketleri", "Kredi kartı hareketleri"],
  ["kredi-raporu", "Kredi raporu"], ["partner-ozet", "Partner özeti"], ["personel-hareketleri", "Maaş ve ödemeler"], ["personel-maliyeti", "Personel raporu"],
  ["pos-raporu", "POS raporu"], ["proje-raporu", "Proje raporu"], ["sayim", "Sayım fişi"], ["kasa-ekstre", "Kasa ekstresi"], ["banka-ekstre", "Banka ekstresi"],
  ["satis-raporu", "Satış raporu"], ["cari-hareketleri", "Cari hesap hareketleri"], ["ekstre", "Hesap ekstresi"], ["cari-ekstre", "Hesap ekstresi"],
];
/** Biçim: para sütunu (₺, binlik ayırıcı). Toplam: alt satırda toplanan sütunlar (birim fiyat, bakiye, oran toplanmaz). */
const MONEY = /tutar|toplam|mesai|sgk|alınan|kalan|ciro|maliyet|hakediş|prim\b|^net|borç|alacak|gelir|gider|ödenen|giren|çıkan|^ödeme$|faiz|komisyon|masraf|kdv|matrah|değer|kâr|fiyat|bakiye|bedel|maaş|avans|kesinti|teminat|anapara|taksit tutarı|limit|tevkifat/i;
const NO_SUM = /birim|ort\.|ortalama|fiyat|bakiye|kur\b|oran|%|limit/i;
const FX = /döviz|usd|\$|eur|para birimi/i;

const pad = (x: number) => String(x).padStart(2, "0");
const dmy = (iso: string) => iso.split("-").reverse().join(".");
function asDate(v: string): Date | null {
  const m = v.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})(?:[ \u00a0](\d{2}):(\d{2}))?$/);
  return m ? new Date(Date.UTC(+m[3], +m[2] - 1, +m[1], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0)) : null;
}
function asMoney(v: V): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  const t = v.replace(/₺|TL|\s/g, "");
  if (/^-?\d{1,3}(\.\d{3})*(,\d+)?$|^-?\d+(,\d+)?$/.test(t)) return Number(t.replace(/\./g, "").replace(",", "."));
  return null;
}
function infoFromName(base: string): string[] {
  const days = base.match(/\d{4}-\d{2}-\d{2}/g) ?? [];
  if (days.length >= 2) return [`Tarih aralığı: ${dmy(days[0]!)} – ${dmy(days[1]!)}`];
  const month = base.match(/(?:^|-)(\d{4})-(\d{2})(?:$|-[^\d])/);
  if (!days.length && month) return [`Dönem: ${month[2]}.${month[1]}`];
  const year = base.match(/-(\d{4})$/);
  if (!days.length && year) return [`Dönem: ${year[1]}`];
  return [];
}
function now(): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${p.day}.${p.month}.${p.year} ${p.hour}:${p.minute}`;
}

/** Excel (.xlsx) rapor dosyası. opts.plain: başlık satırı en üstte, süssüz (toplu yükleme şablonları). */
export async function sheetResponse(filename: string, head: string[], rows: V[][], opts: Opts = {}) {
  const base = filename.replace(/\.csv$/i, "").replace(/\.xlsx$/i, "");
  const name = base + ".xlsx";
  const plain = opts.plain || base.startsWith("ornek-");
  const buf = plain ? await plainSheet(head, rows) : await reportSheet(base, head, rows, opts);
  return new Response(new Uint8Array(buf), {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="${encodeURIComponent(name)}"; filename*=UTF-8''${encodeURIComponent(name)}`,
    },
  });
}

// [Müşteri isteği, 2026-12-29] "kolon adları ortalı olsun okunur olsun harfleri eksik olmasın": başlıklar ortalı;
// sütun genişliği kalın yazı, süzgeç oku ve tutarın ₺ biçimli hâline göre hesaplanır. Uzun başlık satıra kaydırılır ve satır yüksekliği ona göre verilir.
/** Excel'in sütun birimine (Calibri 11 rakam genişliği) yaklaşık yazı genişliği. */
function textWidth(s: string, bold = false, size = 11): number {
  let w = 0;
  for (const ch of s) {
    if (/[ilIı.,:;'|!·\s]/.test(ch)) w += 0.55;
    else if (/[MWmw@%]/.test(ch)) w += 1.5;
    else if (/[A-ZÇĞİÖŞÜ]/.test(ch)) w += 1.25;
    else w += 1;
  }
  return w * (bold ? 1.12 : 1) * (size / 11);
}
/** Kelime kaydırmasıyla kaç satır tutar (Excel kelime ortasından bölmez, sığmayan kelimeyi bölerek taşır). */
function lineCount(s: string, avail: number, bold = false, size = 11): number {
  let lines = 0;
  for (const part of s.split("\n")) {
    let cur = 0; lines++;
    for (const word of part.split(/\s+/).filter(Boolean)) {
      const w = textWidth(word, bold, size), sp = textWidth(" ", bold, size);
      if (cur > 0 && cur + sp + w > avail) { lines++; cur = 0; }
      if (w > avail) { lines += Math.ceil(w / avail) - 1; cur = w % avail; } else cur += (cur > 0 ? sp : 0) + w;
    }
  }
  return Math.max(1, lines);
}
/** Tutarın Excel'de görünen hâli: 1.234.567,00 ₺ (#### çıkmasın diye genişlik buna göre). */
function moneyText(v: number, lira: boolean): string {
  const [i, d] = Math.abs(v).toFixed(2).split(".");
  return (v < 0 ? "-" : "") + i!.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + d + (lira ? " ₺" : "");
}
type ColKind = { money?: (v: V) => string | null; date?: boolean };
const FILTER_ARROW = 5; // ortalı başlıkta sağdaki süzgeç oku metni örtmesin: iki yandan pay
const HEAD_MAX = 30; // bundan uzun başlık satıra kaydırılır
function layout(head: string[], rows: V[][], kinds: ColKind[], arrow: boolean, extra: V[][] = []) {
  const pad = arrow ? FILTER_ARROW : 2;
  const all = [...rows, ...extra];
  const cols = head.map((h, i) => {
    const k = kinds[i] ?? {};
    let data = 0;
    for (const r of all) {
      const v = r[i];
      if (v == null || v === "") continue;
      const m = k.money?.(v);
      const t = m ?? (k.date && typeof v === "string" && asDate(v) ? (v.trim().length > 10 ? "00.00.0000 00:00" : "00.00.0000") : String(v));
      data = Math.max(data, textWidth(t, extra.includes(r)) + (m != null ? 3.5 : 2)); // tutar sağa yaslı: yanındaki yazıya yapışmasın
    }
    const one = textWidth(h, true) + pad;
    const longestWord = Math.max(...h.split(/\s+/).map((w) => textWidth(w, true))) + pad;
    let width = Math.max(8, data, Math.min(one, HEAD_MAX), longestWord);
    width = Math.min(width, Math.max(60, longestWord));
    width = Math.ceil(width * 10) / 10;
    return { width, lines: lineCount(h, width - pad + 0.05, true) };
  });
  const lines = Math.max(1, ...cols.map((c) => c.lines));
  return { columns: cols.map((c) => ({ width: c.width })), headHeight: lines > 1 ? lines * 15 + 4 : undefined };
}

async function plainSheet(head: string[], rows: V[][]) {
  const { columns, headHeight } = layout(head, rows, [], false);
  const data: Row[] = [
    head.map((h) => ({ value: h, fontWeight: "bold" as const, backgroundColor: "#E8EEF7", align: "center" as const, alignVertical: "center" as const, wrap: true, height: headHeight })),
    ...rows.map((r) => r.map((v) => (v == null || v === "" ? null : typeof v === "number" && Number.isFinite(v) ? v : String(v)))),
  ];
  return writeXlsxFile(data, { columns, stickyRowsCount: 1, sheet: "Sayfa1" }).toBuffer();
}

async function reportSheet(base: string, head: string[], rows: V[][], opts: Opts) {
  const company = await getSetting<string>("companyName", "Firma");
  const title = opts.title ?? TITLES.find(([k]) => base === k || base.startsWith(k + "-"))?.[1] ?? base.replace(/-/g, " ");
  const n = Math.max(1, head.length);
  const fx = head.some((h) => /para birimi|^döviz$/i.test(h));
  // Stok raporlarında Giren / Çıkan / Kalan miktardır, para değil
  const qtySheet = head.some((h) => /^birim$|stok kodu|miktar/i.test(h));
  // [2026-12-29] oran sütunları (KDV %, Kâr %, İskonto %) para değil; ₺ ile yazılmasın
  const money = head.map((h) => MONEY.test(h) && !FX.test(h) && !/%|oran/i.test(h) && !(qtySheet && /giren|çıkan|kalan/i.test(h)));
  const fmt = (i: number) => (fx || /\$|usd/i.test(head[i]) ? "#,##0.00" : '#,##0.00 "₺"');
  // Rapor zaten kendi toplam satırını veriyorsa (ör. hesap hareketleri) ikinci toplam eklenmez
  // [DENETİM 2026-12-28] dip satırı sonda olmasa da (birden çok bölüm / dip satırı) ikinci toplam eklenmez
  const isTotal = (r: V[]) => /(^|\s)toplam/i.test(String(r[0] ?? ""));
  const ownTotals = rows.filter(isTotal).length;
  const hasOwnTotal = ownTotals > 0 || !!opts.noTotal;
  const sumCols = head.map((h, i) => money[i] && !NO_SUM.test(h));
  // Verinin hizası: tarih ve numara ortalı, tutarlar sağa yaslı, yazılar sola
  const sample = rows.slice(0, 200);
  const dateCol = head.map((_, i) => sample.some((r) => typeof r[i] === "string" && asDate(r[i] as string) != null));
  const numCol = head.map((_, i) => !money[i] && sample.some((r) => typeof r[i] === "number") && sample.every((r) => r[i] == null || r[i] === "" || typeof r[i] === "number"));
  const addTotal = !hasOwnTotal && rows.length > 1 && sumCols.some(Boolean);

  // Toplam satırı önce hesaplanır: sütun genişliği dip toplamın uzunluğuna da yetsin
  const totals: V[] = head.map((_, i) => (i === 0 ? "Toplam" : sumCols[i] ? Math.round(rows.reduce((s, r) => s + (asMoney(r[i]) ?? 0), 0) * 100) / 100 : null));
  const kinds: ColKind[] = head.map((_, i) => ({
    money: money[i] ? (v: V) => { const m = asMoney(v); return m == null ? null : moneyText(m, !(fx || /\$|usd/i.test(head[i]!))); } : undefined,
    date: dateCol[i],
  }));
  const { columns: cols0, headHeight } = layout(head, rows, kinds, true, addTotal ? [totals] : []);

  // Üst bilgi satırları birleşik hücrede durur; Excel birleşik hücreyi taşırmaz, keser. Tek ya da iki sütunlu raporda
  // sütunlar yazıya yetecek kadar genişletilir, bilgi parçaları gerekirse alt alta yazılır.
  const parts = [...(opts.info ?? infoFromName(base)), `Oluşturma: ${now()}`, `Kayıt sayısı: ${opts.count ?? rows.length - ownTotals}`];
  const joined = parts.join("   ·   ");
  const TOP_MAX = 110;
  const need = Math.min(TOP_MAX, Math.max(textWidth(company, true, 14), textWidth(title, true, 12), ...parts.map((x) => textWidth(x))) + 2);
  const sum0 = cols0.reduce((s, c) => s + c.width, 0);
  const grow = sum0 < need ? (need - sum0) / cols0.length : 0;
  const columns = cols0.map((c) => ({ width: Math.round((c.width + grow) * 10) / 10 }));
  const total = columns.reduce((s, c) => s + c.width, 0);
  const infoRows = textWidth(joined) + 2 <= total ? [joined] : parts;
  const topCell = (value: string, size: number, bold: boolean, extra: object = {}): Row => {
    const lines = lineCount(value, total - 2, bold, size);
    return [{ value, fontSize: size, fontWeight: bold ? "bold" : undefined, columnSpan: n, wrap: lines > 1, height: lines > 1 ? Math.ceil(lines * size * 1.35 + 4) : undefined, alignVertical: "center", ...extra } as Cell, ...Array(n - 1).fill(null)];
  };
  const top: Row[] = [
    topCell(company, 14, true),
    topCell(title, 12, true, { textColor: "#1F3864" }),
    ...infoRows.map((x) => topCell(x, 11, false, { textColor: "#595959" })),
    Array(n).fill(null),
  ];
  // Başlıklar ortalı (yatay ve dikey), uzunsa satıra kaydırılır; verinin kendi hizası aynı kalır
  const headRow: Row = head.map((h) => ({ value: h, fontWeight: "bold" as const, backgroundColor: "#1F3864", textColor: "#FFFFFF", align: "center" as const, alignVertical: "center" as const, wrap: true, height: headHeight }));
  const cell = (v: V, i: number, bold = false): Cell => {
    if (v == null || v === "" || v === "—" || v === "-") return null;
    if (money[i]) { const m = asMoney(v); if (m != null) return { value: m, type: Number, format: fmt(i), fontWeight: bold ? "bold" : undefined }; }
    if (typeof v === "number" && Number.isFinite(v)) return { value: v, type: Number, align: numCol[i] ? "center" : undefined, fontWeight: bold ? "bold" : undefined };
    const s = String(v); const dt = asDate(s);
    if (dt) return { value: dt, type: Date, format: s.length > 10 ? "dd.mm.yyyy hh:mm" : "dd.mm.yyyy", align: "center" };
    return { value: s, fontWeight: bold ? "bold" : undefined };
  };
  const body: Row[] = rows.map((r) => head.map((_, i) => cell(r[i], i, isTotal(r))));
  const totalRow: Row[] = addTotal
    ? [head.map((_, i) => (i === 0 ? { value: "Toplam", fontWeight: "bold" as const, topBorderStyle: "thin" as const } : sumCols[i] ? { value: totals[i] as number, type: Number, format: fmt(i), fontWeight: "bold" as const, topBorderStyle: "thin" as const } : { value: "", topBorderStyle: "thin" as const }))]
    : [];
  const data: Row[] = [...top, headRow, ...body, ...totalRow];
  const headIndex = top.length + 1; // 1 tabanlı satır no
  const lastRow = top.length + 1 + body.length;
  const col = (i: number) => { let s = "", x = i + 1; while (x > 0) { const m = (x - 1) % 26; s = String.fromCharCode(65 + m) + s; x = Math.floor((x - 1) / 26); } return s; };
  const ref = `${col(0)}${headIndex}:${col(n - 1)}${Math.max(headIndex, lastRow)}`;
  const autoFilter = {
    files: {
      transform: {
        "xl/worksheets/sheet{id}.xml": { transform: (xml: string) => xml.replace("</sheetData>", `</sheetData><autoFilter ref="${ref}"/>`) },
        "xl/workbook.xml": { transform: (xml: string) => (xml.includes("<definedName ") ? xml : xml.replace(/<definedNames\/>|<definedNames><\/definedNames>/, "").replace("</sheets>", `</sheets><definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">'Rapor'!$${col(0)}$${headIndex}:$${col(n - 1)}$${Math.max(headIndex, lastRow)}</definedName></definedNames>`)) },
      },
    },
  };
  // Üçüncü bağımsız değişken dosya seçenekleri: otomatik süzgeç kütüphanede hazır olmadığından küçük bir eklentiyle yazılır
  const write = writeXlsxFile as unknown as (d: Row[], sheet: object, file: object) => { toBuffer(): Promise<Buffer> };
  return write(data, { columns, stickyRowsCount: headIndex, sheet: "Rapor", orientation: "landscape" }, { features: [autoFilter] }).toBuffer();
}
