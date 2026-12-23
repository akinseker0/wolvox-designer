// [MYSQL] Bu dalda veritabanı Türkçe harf düzeniyle (utf8mb4_turkish_ci) kurulur: karşılaştırma zaten büyük / küçük harf
// duyarsızdır ve Türkçe kurala uyar (ş = Ş, i = İ, ı = I). Kalan tek fark İngilizce yazımdır: "istanbul" yazınca "ISTANBUL"
// (noktasız I ile) bulunsun diye aranan sözdeki i / I / ı / İ harflerinin iki biçimi de denenir. Aramalar artık "mode" taşımaz
// (MySQL'de yok); contains / startsWith / endsWith koşullarının hepsine uygulanır. equals'a dokunulmaz.
const SWAP = new Set(["i", "I", "ı", "İ"]);
const MAX = 64;

/** Aranan sözün i / I biçimleri (en çok 64). i, I, ı, İ yoksa yalnız kendisi. */
export function trVariants(term: string): string[] {
  let out = [""];
  let budget = MAX;
  for (const c of [...term]) {
    if (SWAP.has(c) && budget / 2 >= 1) { budget /= 2; out = out.flatMap((x) => [x + "i", x + "I"]); }
    else out = out.map((x) => x + c);
  }
  return [...new Set(out)];
}

type Obj = Record<string, unknown>;

/** Prisma sorgu koşulundaki { alan: { contains | startsWith | endsWith: söz } } koşullarını
 *  i / I biçimlerinin herhangi biriyle eşleşen OR'a çevirir. Girdiyi değiştirmez, yeni nesne döner
 *  (aynı koşul nesnesi findMany ve count'ta birlikte kullanılıyor). Düz nesne olmayanlar (tarih, Decimal) olduğu gibi kalır. */
export function foldWhere<T>(node: T): T {
  if (Array.isArray(node)) return node.map(foldWhere) as T;
  if (!isPlain(node)) return node;
  const out: Obj = {};
  const extra: Obj[] = [];
  for (const [k, v] of Object.entries(node as Obj)) {
    if (isPlain(v)) {
      const op = (["contains", "startsWith", "endsWith"] as const).find((o) => typeof v[o] === "string");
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
