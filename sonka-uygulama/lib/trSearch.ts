// Türkçe harflerde büyük/küçük harf duyarsız arama.
// Veritabanı yerel ayarsız (C) kurulunca PostgreSQL'in ILIKE'ı ("mode: insensitive") yalnız İngilizce harfleri
// eşler: "şahin" yazınca "Şahin", "diş" yazınca "DİŞ" bulunmaz. Burada aranan sözün Türkçe harfleri için
// büyük / küçük biçimleri üretilir ve arama bunların herhangi biriyle eşleşir (ILIKE İngilizce harfleri zaten eşler).
// Örnek: "DİŞ" → "DİŞ", "DiŞ", "Dİş", "Diş". Ascii i / I de İ / ı ile eşlenir (istanbul → İSTANBUL, ışık → IŞIK).

const PAIRS: Record<string, string[]> = {
  "ş": ["ş", "Ş"], "Ş": ["Ş", "ş"], "ö": ["ö", "Ö"], "Ö": ["Ö", "ö"], "ü": ["ü", "Ü"], "Ü": ["Ü", "ü"],
  "ç": ["ç", "Ç"], "Ç": ["Ç", "ç"], "ğ": ["ğ", "Ğ"], "Ğ": ["Ğ", "ğ"], "â": ["â", "Â"], "Â": ["Â", "â"],
  "î": ["î", "Î"], "Î": ["Î", "î"], "û": ["û", "Û"], "Û": ["Û", "û"],
  "İ": ["İ", "i"], "ı": ["ı", "I"],
  // İngilizce i / I'yı ILIKE zaten birbirine eşler; Türkçe eşleri (İ, ı) ayrıca denenir
  "i": ["i", "İ"], "I": ["I", "ı"],
};
const MAX = 64;

/** Aranan sözün Türkçe büyük / küçük harf biçimleri (en çok 64). Türkçe harf yoksa yalnız kendisi. */
export function trVariants(term: string): string[] {
  let out = [""];
  // önce İngilizce dışı harfler (her biri gerçek bir fark), bütçe kalırsa i / I
  const chars = [...term];
  const expand = new Set<number>();
  let budget = MAX;
  for (const pass of [0, 1]) {
    chars.forEach((c, i) => {
      const alt = PAIRS[c];
      if (!alt || expand.has(i)) return;
      const ascii = c === "i" || c === "I";
      if ((pass === 0) === ascii) return;
      if (budget / 2 < 1) return;
      budget /= 2; expand.add(i);
    });
  }
  chars.forEach((c, i) => {
    const alt = expand.has(i) ? PAIRS[c] : [c];
    out = out.flatMap((s) => alt.map((a) => s + a));
  });
  return [...new Set(out)];
}

type Obj = Record<string, unknown>;

/** Prisma sorgu koşulundaki { alan: { contains | startsWith | endsWith | equals: söz, mode: "insensitive" } } koşullarını
 *  Türkçe biçimlerinin herhangi biriyle eşleşen OR'a çevirir. Girdiyi değiştirmez, yeni nesne döner
 *  (aynı koşul nesnesi findMany ve count'ta birlikte kullanılıyor). Düz nesne olmayanlar (tarih, Decimal) olduğu gibi kalır. */
export function foldWhere<T>(node: T): T {
  if (Array.isArray(node)) return node.map(foldWhere) as T;
  if (!isPlain(node)) return node;
  const out: Obj = {};
  const extra: Obj[] = [];
  for (const [k, v] of Object.entries(node as Obj)) {
    if (isPlain(v) && v.mode === "insensitive") {
      const op = (["contains", "startsWith", "endsWith", "equals"] as const).find((o) => typeof v[o] === "string");
      if (op) {
        const vars = trVariants(v[op] as string);
        if (vars.length > 1) { extra.push({ OR: vars.map((s) => ({ [k]: { ...v, [op]: s } })) }); continue; }
      }
    }
    out[k] = foldWhere(v);
  }
  if (extra.length) {
    const and = out.AND;
    out.AND = [...(Array.isArray(and) ? and : and ? [and] : []), ...extra];
  }
  return out as T;
}

function isPlain(v: unknown): v is Obj {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}
