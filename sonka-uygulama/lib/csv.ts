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
const MONEY = /tutar|toplam|mesai|sgk|alınan|kalan|ciro|maliyet|hakediş|prim\b|^net|borç|alacak|gelir|gider|ödenen|giren|çıkan|^ödeme$|faiz|komisyon|masraf|kdv|matrah|değer|kâr|fiyat|bakiye|bedel|maaş|avans|kesinti|teminat|anapara|taksit tutarı|limit/i;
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

function widths(head: string[], rows: V[][]) {
  return head.map((h, i) => {
    const longest = Math.max(h.length, ...rows.slice(0, 500).map((r) => (r[i] == null ? 0 : String(r[i]).length)));
    return { width: Math.min(60, Math.max(8, longest + 2)) };
  });
}

async function plainSheet(head: string[], rows: V[][]) {
  const data: Row[] = [
    head.map((h) => ({ value: h, fontWeight: "bold" as const, backgroundColor: "#E8EEF7" })),
    ...rows.map((r) => r.map((v) => (v == null || v === "" ? null : typeof v === "number" && Number.isFinite(v) ? v : String(v)))),
  ];
  return writeXlsxFile(data, { columns: widths(head, rows), stickyRowsCount: 1, sheet: "Sayfa1" }).toBuffer();
}

async function reportSheet(base: string, head: string[], rows: V[][], opts: Opts) {
  const company = await getSetting<string>("companyName", "Firma");
  const title = opts.title ?? TITLES.find(([k]) => base === k || base.startsWith(k + "-"))?.[1] ?? base.replace(/-/g, " ");
  const n = Math.max(1, head.length);
  const fx = head.some((h) => /para birimi|^döviz$/i.test(h));
  // Stok raporlarında Giren / Çıkan / Kalan miktardır, para değil
  const qtySheet = head.some((h) => /^birim$|stok kodu|miktar/i.test(h));
  const money = head.map((h) => MONEY.test(h) && !FX.test(h) && !(qtySheet && /giren|çıkan|kalan/i.test(h)));
  const fmt = (i: number) => (fx || /\$|usd/i.test(head[i]) ? "#,##0.00" : '#,##0.00 "₺"');
  // Rapor zaten kendi toplam satırını veriyorsa (ör. hesap hareketleri) ikinci toplam eklenmez
  // [DENETİM 2026-12-28] dip satırı sonda olmasa da (birden çok bölüm / dip satırı) ikinci toplam eklenmez
  const isTotal = (r: V[]) => /(^|\s)toplam/i.test(String(r[0] ?? ""));
  const ownTotals = rows.filter(isTotal).length;
  const hasOwnTotal = ownTotals > 0 || !!opts.noTotal;
  const sumCols = head.map((h, i) => money[i] && !NO_SUM.test(h));
  // Tarih ve numara sütunları ortalı (başlık da), tutarlar sağa yaslı, yazılar sola
  const sample = rows.slice(0, 200);
  const dateCol = head.map((_, i) => sample.some((r) => typeof r[i] === "string" && asDate(r[i] as string) != null));
  const numCol = head.map((_, i) => !money[i] && sample.some((r) => typeof r[i] === "number") && sample.every((r) => r[i] == null || r[i] === "" || typeof r[i] === "number"));
  const alignOf = (i: number) => (money[i] ? ("right" as const) : dateCol[i] || numCol[i] ? ("center" as const) : ("left" as const));
  const addTotal = !hasOwnTotal && rows.length > 1 && sumCols.some(Boolean);

  const info = [...(opts.info ?? infoFromName(base)), `Oluşturma: ${now()}`, `Kayıt sayısı: ${opts.count ?? rows.length - ownTotals}`].join("   ·   ");
  const top: Row[] = [
    [{ value: company, fontWeight: "bold", fontSize: 14, columnSpan: n }, ...Array(n - 1).fill(null)],
    [{ value: title, fontWeight: "bold", fontSize: 12, textColor: "#1F3864", columnSpan: n }, ...Array(n - 1).fill(null)],
    [{ value: info, textColor: "#595959", columnSpan: n }, ...Array(n - 1).fill(null)],
    Array(n).fill(null),
  ];
  const headRow: Row = head.map((h, i) => ({ value: h, fontWeight: "bold" as const, backgroundColor: "#1F3864", textColor: "#FFFFFF", align: alignOf(i), alignVertical: "center" as const }));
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
    ? [head.map((_, i) => (i === 0 ? { value: "Toplam", fontWeight: "bold" as const, topBorderStyle: "thin" as const } : sumCols[i] ? { value: Math.round(rows.reduce((s, r) => s + (asMoney(r[i]) ?? 0), 0) * 100) / 100, type: Number, format: fmt(i), fontWeight: "bold" as const, topBorderStyle: "thin" as const } : { value: "", topBorderStyle: "thin" as const }))]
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
  const columns = widths(head, rows).map((c, i) => ({ width: money[i] ? Math.max(c.width, 14) : c.width }));
  // Üçüncü bağımsız değişken dosya seçenekleri: otomatik süzgeç kütüphanede hazır olmadığından küçük bir eklentiyle yazılır
  const write = writeXlsxFile as unknown as (d: Row[], sheet: object, file: object) => { toBuffer(): Promise<Buffer> };
  return write(data, { columns, stickyRowsCount: headIndex, sheet: "Rapor", orientation: "landscape" }, { features: [autoFilter] }).toBuffer();
}
