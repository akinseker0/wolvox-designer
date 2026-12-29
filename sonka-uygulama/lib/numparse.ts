/**
 * [2026-12-29] Tutar / miktar kutularının tek okuma kuralı (istemci ve sunucu aynı dosyayı kullanır).
 * Tarayıcının diline bakılmaz: 1500, 1.500, 1500,50, 1.500,50, 1.234.567,89 ve 1500.50 hep aynı okunur.
 *  - Virgül ve nokta birlikteyse sondaki ondalık, öbürü binlik ayırıcıdır.
 *  - Yalnız virgül: ondalık (1500,50).
 *  - Yalnız nokta: tutarda "1.500" (1-3 hane, nokta, 3 hane) binliktir; "1500.50" ondalıktır.
 *    Miktarda "1.500" hem 1,5 hem 1500 olabileceği için kabul edilmez, kullanıcıya sorulur.
 *    Fiyatta (4 ondalığa kadar) "1,500" de aynı nedenle sorulur.
 *    Kurda ve yüzdede nokta hep ondalıktır (binlik ayırıcı beklenmez).
 *  - Anlaşılmayan yazım hata verir; eskisi gibi sessizce 0 ya da yanlış sayı kaydedilmez.
 */
export type NumKind = "money" | "price" | "qty" | "rate" | "pct";
export type NumParse = { ok: true; value: number | null } | { ok: false; error: string };

const MAX_DEC: Record<NumKind, number> = { money: 2, price: 4, qty: 3, rate: 6, pct: 2 };
const LABEL: Record<NumKind, string> = { money: "Tutar", price: "Fiyat", qty: "Miktar", rate: "Kur", pct: "Oran" };

function groupsOk(intPart: string, sep: string): boolean {
  const g = intPart.split(sep);
  return /^\d{1,3}$/.test(g[0]) && g.slice(1).every((x) => /^\d{3}$/.test(x));
}

export function parseNum(raw: string | null | undefined, kind: NumKind = "money"): NumParse {
  const shown = String(raw ?? "").trim();
  let t = shown.replace(/[\s\u00a0\u202f₺]/g, "").replace(/(tl|try)$/i, "");
  if (!t) return { ok: true, value: null };
  const bad: NumParse = { ok: false, error: `"${shown}" sayı olarak anlaşılmadı. Örnek: 1500 ya da 1.500,50` };
  let neg = false;
  if (t[0] === "-" || t[0] === "−") { neg = true; t = t.slice(1); }
  if (!/^[\d.,]+$/.test(t) || !/\d/.test(t) || /^[.,]|[.,]$/.test(t)) return bad;
  const dots = (t.match(/\./g) ?? []).length, commas = (t.match(/,/g) ?? []).length;
  let intPart = t, frac = "";
  if (dots && commas) {
    const dec = t.lastIndexOf(".") > t.lastIndexOf(",") ? "." : ",";
    const grp = dec === "." ? "," : ".";
    if ((dec === "." ? dots : commas) !== 1) return bad;
    [intPart, frac] = t.split(dec);
    if (intPart.includes(dec) || frac.includes(grp) || !groupsOk(intPart, grp)) return bad;
    intPart = intPart.split(grp).join("");
  } else if (commas) {
    if (commas > 1) return bad;
    [intPart, frac] = t.split(",");
    // fiyatta "1,500" hem 1,5 hem 1500 olabilir: sorulur (tutarda zaten en çok 2 ondalık)
    if (kind === "price" && frac.length === 3 && /^[1-9]\d{0,2}$/.test(intPart))
      return { ok: false, error: `"${shown}": 1,5 mi 1500 mü? Bin beş yüz için 1.500 ya da 1500, bir buçuk için 1,5 yazın.` };
  } else if (dots > 1) {
    if (kind === "rate" || kind === "pct" || !groupsOk(t, ".")) return bad;
    intPart = t.split(".").join("");
  } else if (dots === 1) {
    const [a, b] = t.split(".");
    const looksGrouped = /^[1-9]\d{0,2}$/.test(a) && /^\d{3}$/.test(b);
    if (looksGrouped && (kind === "money" || kind === "price")) intPart = a + b;
    else if (looksGrouped && kind === "qty") return { ok: false, error: `"${shown}": 1,5 mi 1500 mü? Binlik için nokta koymadan yazın (1500), ondalık için virgül kullanın (1,5).` };
    else { intPart = a; frac = b; }
  }
  if (frac.length > MAX_DEC[kind]) {
    const ex = kind === "money" ? " 1500 için 1.500 ya da 1500 yazın." : "";
    return { ok: false, error: `"${shown}": ${LABEL[kind].toLocaleLowerCase("tr")} virgülden sonra en çok ${MAX_DEC[kind]} hane olur.${ex}` };
  }
  const v = Number(`${intPart}${frac ? "." + frac : ""}`);
  if (!Number.isFinite(v)) return bad;
  return { ok: true, value: neg ? -v : v };
}

/** Sunucunun aldığı değer: kutular düz sayı gönderir (1500.5); başka yoldan gelen yazı aynı kuralla okunur. */
export function readNumText(raw: string, kind: NumKind = "price"): NumParse {
  const t = raw.trim();
  if (/^-?\d+(\.\d+)?$/.test(t)) return { ok: true, value: Number(t) };
  return parseNum(t, kind);
}

/** Ekranda gösterilecek yazım (tr-TR). */
export function formatNum(v: number, kind: NumKind = "money"): string {
  if (!Number.isFinite(v)) return "";
  const max = MAX_DEC[kind];
  if (kind === "money" || kind === "price") {
    const frac = Math.abs(v % 1) > 1e-9;
    return v.toLocaleString("tr-TR", { minimumFractionDigits: frac ? 2 : 0, maximumFractionDigits: max });
  }
  return v.toLocaleString("tr-TR", { useGrouping: false, maximumFractionDigits: max });
}
