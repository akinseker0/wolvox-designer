// Fatura tasarımı (müşteri isteği 6a.5): Ayarlar > Fatura tasarımı'nda seçilen şablon, yazı boyutu, logo yeri,
// gösterilecek sütun ve alanlar. Sonka'nın fatura PDF'ini ve isteğe bağlı olarak e-Fatura / e-Arşiv XSLT'sini biçimlendirir.
// Renk, logo var / yok, alt not ve banka hesapları eski anahtarlarda (invoice.pdfAccent, invoice.pdfLogo, invoice.pdfFooter, invoice.pdfBanks).

export const DESIGN_TEMPLATES = { klasik: "Klasik", cizgili: "Çizgili tablo", sade: "Sade" } as const;
export const DESIGN_SIZES = { kucuk: "Küçük", normal: "Normal", buyuk: "Büyük" } as const;
export const DESIGN_LOGO = { sol: "Solda", sag: "Sağda", yok: "Gösterme" } as const;
export const DESIGN_LOGO_SIZE = { kucuk: "Küçük", normal: "Normal", buyuk: "Büyük" } as const;

/** Açılıp kapanabilen sütunlar ve alanlar. Mal / hizmet adı, miktar, birim fiyat ve tutar her zaman yazılır. */
export const DESIGN_COLS = { sira: "Sıra no", kod: "Ürün kodu", indirim: "İndirim", kdvOran: "KDV oranı", kdvTutar: "KDV tutarı" } as const;
export const DESIGN_FIELDS = {
  belgeNo: "Belge no", tip: "Fatura tipi", ettn: "ETTN", kur: "Döviz kuru ve TL karşılığı", yaziyla: "Tutar yazıyla (Yalnız …)",
  vade: "Son ödeme tarihi", not: "Fatura notu", banka: "Banka hesapları", imza: "Teslim eden / teslim alan imza alanı",
} as const;

export type DesignCol = keyof typeof DESIGN_COLS;
export type DesignField = keyof typeof DESIGN_FIELDS;
export type InvoiceDesign = {
  template: keyof typeof DESIGN_TEMPLATES;
  size: keyof typeof DESIGN_SIZES;
  logoSize: keyof typeof DESIGN_LOGO_SIZE;
  title: string; // boşsa fatura türü (E-FATURA / E-ARŞİV) yazılır
  headerNote: string; // firma bilgisinin altına
  cols: Record<DesignCol, boolean>;
  fields: Record<DesignField, boolean>;
  embedXslt: boolean; // kesilen faturanın UBL'ine bu tasarımdan üretilen XSLT'yi göm (entegratörle doğrulanmadı)
};
/** Eski anahtarlarla birlikte tam görünüm (PDF ve XSLT için). */
export type InvoiceLookFull = InvoiceDesign & { accent: string; logo: keyof typeof DESIGN_LOGO; footer: string; bankIds: string[] };

export const DEFAULT_DESIGN: InvoiceDesign = {
  template: "klasik", size: "normal", logoSize: "normal", title: "", headerNote: "",
  cols: { sira: true, kod: false, indirim: true, kdvOran: true, kdvTutar: true },
  fields: { belgeNo: true, tip: true, ettn: true, kur: true, yaziyla: true, vade: true, not: true, banka: true, imza: false },
  embedXslt: false,
};
export const DEFAULT_ACCENT = "#1f4e79";

const pickKey = <T extends object>(o: T, v: unknown, d: keyof T): keyof T => (typeof v === "string" && v in o ? (v as keyof T) : d);
const clip = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, max) : "");

/** Kayıtlı ya da formdan gelen değeri güvenli tasarıma çevirir; tanınmayan alan varsayılana düşer. */
export function parseDesign(v: unknown): InvoiceDesign {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  const cols = (o.cols && typeof o.cols === "object" ? o.cols : {}) as Record<string, unknown>;
  const fields = (o.fields && typeof o.fields === "object" ? o.fields : {}) as Record<string, unknown>;
  return {
    template: pickKey(DESIGN_TEMPLATES, o.template, "klasik"),
    size: pickKey(DESIGN_SIZES, o.size, "normal"),
    logoSize: pickKey(DESIGN_LOGO_SIZE, o.logoSize, "normal"),
    title: clip(o.title, 40),
    headerNote: clip(o.headerNote, 200),
    cols: Object.fromEntries((Object.keys(DESIGN_COLS) as DesignCol[]).map((k) => [k, typeof cols[k] === "boolean" ? cols[k] : DEFAULT_DESIGN.cols[k]])) as InvoiceDesign["cols"],
    fields: Object.fromEntries((Object.keys(DESIGN_FIELDS) as DesignField[]).map((k) => [k, typeof fields[k] === "boolean" ? fields[k] : DEFAULT_DESIGN.fields[k]])) as InvoiceDesign["fields"],
    embedXslt: o.embedXslt === true,
  };
}

/** Form ya da önizleme adresindeki alanlar: template, size, logoSize, title, headerNote, col_<ad>=1, fld_<ad>=1, accent, logo, footer. */
export function lookFromParams(get: (k: string) => string | null, has: (k: string) => boolean): Omit<InvoiceLookFull, "bankIds"> {
  const d = parseDesign({
    template: get("template"), size: get("size"), logoSize: get("logoSize"), title: get("title") ?? "", headerNote: get("headerNote") ?? "",
    cols: Object.fromEntries(Object.keys(DESIGN_COLS).map((k) => [k, has(`col_${k}`)])),
    fields: Object.fromEntries(Object.keys(DESIGN_FIELDS).map((k) => [k, has(`fld_${k}`)])),
    embedXslt: has("embedXslt"),
  });
  const accent = get("accent") ?? "";
  return { ...d, accent: /^#[0-9a-f]{6}$/i.test(accent) ? accent : DEFAULT_ACCENT, logo: pickKey(DESIGN_LOGO, get("logo"), "sol"), footer: clip(get("footer"), 300) };
}

export const FONT_SCALE: Record<InvoiceDesign["size"], number> = { kucuk: 0.9, normal: 1, buyuk: 1.12 };
export const LOGO_BOX: Record<InvoiceDesign["logoSize"], [number, number]> = { kucuk: [80, 40], normal: [110, 54], buyuk: [150, 72] };

// ---- Tutar yazıyla ----
const ONES = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
const GROUPS = ["", "bin", "milyon", "milyar", "trilyon"];

function under1000(n: number) {
  const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10;
  return `${h ? (h === 1 ? "" : ONES[h]) + "yüz" : ""}${TENS[t]}${ONES[o]}`;
}

/** Tam sayıyı Türkçe yazar: 1250 → "binikiyüzelli". Faturalardaki "Yalnız" satırı bitişik yazılır. */
export function sayiYaziyla(n: number): string {
  n = Math.floor(Math.abs(n));
  if (n === 0) return "sıfır";
  const parts: string[] = [];
  let g = 0;
  while (n > 0 && g < GROUPS.length) {
    const chunk = n % 1000;
    if (chunk) parts.unshift(g === 1 && chunk === 1 ? "bin" : under1000(chunk) + GROUPS[g]);
    n = Math.floor(n / 1000); g++;
  }
  return parts.join("");
}

const CUR_WORD: Record<string, [string, string]> = { TRY: ["TürkLirası", "Kuruş"], USD: ["ABDDoları", "Sent"], EUR: ["Avro", "Sent"], GBP: ["İngilizSterlini", "Peni"] };

/** "Yalnız binikiyüzelliTürkLirası otuzKuruş" biçimi. Bilinmeyen para biriminde kod yazılır. */
export function tutarYaziyla(amount: number, currency = "TRY"): string {
  const v = Math.round(Math.abs(amount) * 100);
  const whole = Math.floor(v / 100), frac = v % 100;
  const [big, small] = CUR_WORD[currency] ?? [currency, "/100"];
  return `Yalnız ${sayiYaziyla(whole)}${big}${frac ? ` ${CUR_WORD[currency] ? sayiYaziyla(frac) + small : `${frac}${small}`}` : ""}`;
}
