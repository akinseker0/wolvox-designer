// [MÜŞTERİ 2026-12-30] Birimin e-Fatura / e-İrsaliye karşılığı (UBL unitCode). Birimler ekranındaki kısa liste ve
// gelen faturada / fatura ve irsaliye görünümünde kodun Türkçe adı. Kodların hepsi GİB'in kod listesinde var
// (kurallar/gib/schematron/UBL-TR_Codelist.xml, UnitCodeList; scripts/ubl-kural-test.ts denetler).
// Kodu boş birim belgeye C62 (Adet) olarak gider (build.ts, despatchManager.ts).

export const UNIT_CODES: [string, string][] = [
  ["C62", "Adet"], ["SET", "Set"], ["PR", "Çift"], ["PA", "Paket"], ["BX", "Kutu"], ["CT", "Koli"], ["BG", "Torba"],
  ["RO", "Rulo"], ["PF", "Palet"], ["BO", "Şişe"], ["JR", "Bidon"], ["KGM", "Kilogram"], ["GRM", "Gram"], ["TNE", "Ton"],
  ["LTR", "Litre"], ["MTR", "Metre"], ["MTK", "Metrekare"], ["MTQ", "Metreküp"], ["HUR", "Saat"], ["DAY", "Gün"], ["MON", "Ay"],
];

/** Kod → Türkçe ad (NIU da adettir). */
export const UNIT_NAME: Record<string, string> = { ...Object.fromEntries(UNIT_CODES), NIU: "Adet" };

/** Fatura ve irsaliye görünümünün (XSLT) birim şablonu: kod Türkçe adıyla, listede yoksa kodun kendisi. */
export function unitXslTemplate(): string {
  const when = Object.entries(UNIT_NAME).map(([k, v]) => `<xsl:when test="$k='${k}'">${v}</xsl:when>`).join("");
  return `<xsl:template name="birim"><xsl:param name="k"/><xsl:choose>${when}<xsl:otherwise><xsl:value-of select="$k"/></xsl:otherwise></xsl:choose></xsl:template>`;
}

// [MÜŞTERİ 2026-12-30] Karşılık birim adından kendiliğinden gelir: müşteri seçmek zorunda kalmaz, yanlış seçip bozamaz.
// Büyük / küçük ve Türkçe harf farkı, "Koli (12li)" gibi ekler ve kısaltmalar (kg, mt, lt, m², ad...) tanınır.
const ALIAS: [string, string[]][] = [
  ["C62", ["adet", "ad", "tane", "pcs", "piece", "parca"]], ["SET", ["set", "takim"]], ["PR", ["cift"]],
  ["PA", ["paket", "pk", "pkt"]], ["BX", ["kutu"]], ["CT", ["koli"]], ["BG", ["torba", "cuval"]], ["RO", ["rulo"]],
  ["PF", ["palet"]], ["BO", ["sise"]], ["JR", ["bidon"]],
  ["KGM", ["kilogram", "kg", "kilo", "kgm"]], ["GRM", ["gram", "gr", "g", "grm"]], ["TNE", ["ton"]],
  ["LTR", ["litre", "lt", "l", "ltr"]], ["MTR", ["metre", "mt", "m", "mtr"]],
  ["MTK", ["metrekare", "m2", "mt2", "metre kare"]], ["MTQ", ["metrekup", "m3", "mt3", "metre kup"]],
  ["HUR", ["saat", "sa", "sat"]], ["DAY", ["gun"]], ["MON", ["ay"]],
];
const KEY = new Map(ALIAS.flatMap(([k, ws]) => ws.map((w) => [w, k] as [string, string])));
const fold = (s: string) => s.toLocaleLowerCase("tr-TR").replace(/²/g, "2").replace(/³/g, "3")
  .replace(/[çc]/g, "c").replace(/ğ/g, "g").replace(/[ıi̇]/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/\u0307/g, "");

/** Birim adından GİB kodu; tanınmazsa null. */
export function guessUnitCode(name: string | null | undefined): string | null {
  if (!name) return null;
  const s = fold(name).replace(/\(.*?\)/g, " ").replace(/[.,;:/_-]+/g, " ").replace(/\s+/g, " ").trim();
  if (!s) return null;
  if (KEY.has(s)) return KEY.get(s)!;
  const first = s.split(" ")[0].replace(/\d+$/, (d) => (/^m(t)?$/.test(s.split(" ")[0].replace(/\d+$/, "")) ? d : ""));
  return KEY.get(first) ?? KEY.get(s.replace(/\s*\d+.*$/, "")) ?? null;
}

/** Karşılık addan geliyorsa (tanınan ad, kayıtlı kod yok ya da addakiyle aynı) ekranda değiştirilemez yazıdır. */
export const unitCodeFixed = (u: { name: string; code: string | null }) => { const g = guessUnitCode(u.name); return !!g && (!u.code || u.code === g); };

/** Belgeye giden kod: kayıtlı kod, yoksa addan, o da yoksa Adet. Ekranda görünen de budur. */
export const unitCodeOf = (u: { name?: string | null; code?: string | null } | null | undefined) => u?.code || guessUnitCode(u?.name) || "C62";
