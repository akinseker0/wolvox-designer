// [MÜŞTERİ İSTEĞİ 2026-12-29] "Ahmet'in borcu ne", "membran filtre stokta kaç": sorudaki ismi kayıt adlarıyla karşılaştırır.
// Projeden bağımsızdır; kayıtları okuyan taraf varlik.ts'tir. İsimler koda yazılmaz, her soruda veritabanından okunur.
import { mesafe, yazi, type Sozcuk } from "./cekirdek";

/** İsim hâl ve iyelik ekleri: "Ahmet'in", "Kaya'nın", "Ayşe'ye" (kesme işareti yazılmasa da) */
const ISIM_EK = /^(?:l[ae]r)?(?:i|u|si|su|im|um|imiz|umuz)?(?:n?in|n?un|n?i|n?u|y?i|y?u|n?[ae]|y?[ae]|n?d[ae]n?|n?t[ae]n?|d[ae]ki|t[ae]ki|y?l[ae]|n?ki)?(?:ki)?$/;
const YUMUSAK: Record<string, string> = { k: "g", t: "d", p: "b" };
/** Adla gelen hitap sözcükleri; kayıt adında geçmiyorsa aranmaz */
export const HITAP = new Set(["bey", "beyin", "beye", "beyi", "beyden", "hanim", "hanimin", "hanima", "hanimi", "hanimdan", "abi", "abinin", "abla", "ablanin", "usta", "ustanin", "ustaya", "hoca", "hocanin", "sayin", "adli", "isimli", "adinda", "isminde", "ismindeki", "adindaki", "numarali", "kisisi", "kisinin", "kisisinin", "adamin", "den", "dan", "nin", "nun", "lik", "luk", "lu", "li"]);

/** Ölçü birimlerinin yazılışları */
const BIRIM: Record<string, string> = { litre: "l", lt: "l", litrelik: "l", inch: "inc", metre: "m", mt: "m" };
/** Tek başına ayırt etmeyen sözcükler: yalnız bunlar tutan kayıt önerilmez */
const GENEL_AD = new Set("ltd sti as san tic ticaret sanayi limited sirketi filtre su".split(" "));

const parca = (s: string) => yazi(s).replace(/[./-]/g, " ").split(" ").filter(Boolean);

/** Sorudaki sözcük isimdeki sözcüğe uyuyor mu: 3 = aynı, 2 = ekli hâli, 1 = yazım hatası ya da ismin başı, 0 = uymuyor */
export function adUyar(q: Sozcuk, w: string): 0 | 1 | 2 | 3 {
  if (q.kok === w || q.t === w || BIRIM[q.t] === w) return 3;
  // "200lük", "12lik"
  if (/^\d+$/.test(w) && q.t.startsWith(w) && /^[a-z]{1,4}$/.test(q.t.slice(w.length))) return 2;
  if (w.length >= 2 && q.t.startsWith(w) && ISIM_EK.test(q.t.slice(w.length))) return 2;
  const y = YUMUSAK[w[w.length - 1]];
  if (w.length >= 3 && y && q.t.startsWith(w.slice(0, -1) + y) && /^[aeiu]/.test(q.t.slice(w.length)) && ISIM_EK.test(q.t.slice(w.length))) return 2;
  // rakam ve ölçülerde hata aranmaz (75 ≠ 100)
  if (/\d/.test(w) || /\d/.test(q.t)) return 0;
  if (q.t.length >= 3 && w.startsWith(q.kok ?? q.t)) return 1;
  const tol = w.length >= 8 ? 2 : w.length >= 4 ? 1 : 0;
  if (!tol || q.t[0] !== w[0]) return 0;
  const adaylar = q.kok ? [q.kok] : [q.t, ...Array.from({ length: Math.min(5, Math.max(0, q.t.length - 3)) }, (_, k) => q.t.slice(0, q.t.length - k - 1)).filter((k) => ISIM_EK.test(q.t.slice(k.length)))];
  return adaylar.some((k) => k.length >= 3 && mesafe(k, w, tol) <= tol) ? 1 : 0;
}

export type Aday = { id: string; ad: string; /** Aranırken bakılan öteki yazılar (unvan, kod, kategori) */ ek?: string[] };
export type AdSonuc<T> = { kayit: T; /** Tutan sözcük sayısı */ tutan: number; puan: number; /** Her sözcük aynen ya da ekiyle tuttu */ kesin: boolean; /** Adın tamamı yazılmış */ tamAd: boolean; /** Ayırt edici bir sözcük tuttu */ ozgu: boolean; /** Dönem sanılıp isimde geçen sözcükler ("Kasım Yılmaz") */ yan: number; /** Yalnız marka / kategori / unvan tuttu, adın kendisi değil */ disAd?: boolean };

/** Kalan sözcükleri kayıtlarla karşılaştırır. Bütün sözcükleri tutan kayıtlar varsa yalnız onlar; kesin eşleşme varsa yazım hatalılar elenir.
 *  yan: soruda geçen, konuya ya da döneme sayılmış ama isimde de olabilecek sözcükler (yalnız sıralamada). */
export function adEslestir<T extends Aday>(kalan: Sozcuk[], kayitlar: T[], yan: Sozcuk[] = []): { tam: AdSonuc<T>[]; kismi: AdSonuc<T>[] } {
  const tam: AdSonuc<T>[] = [], kismi: AdSonuc<T>[] = [];
  // "MBR-100" → mbr + 100
  kalan = kalan.flatMap((q) => (/[a-z0-9][./-][a-z0-9]/.test(q.t) && !q.kok ? q.t.split(/[./-]+/).filter(Boolean).map((t) => ({ t, kok: null, ham: t })) : [q]));
  const gerekli = kalan.filter((q) => !HITAP.has(q.t));
  const ara = gerekli.length ? gerekli : kalan;
  for (const k of kayitlar) {
    const adW = parca(k.ad), ekW = (k.ek ?? []).flatMap((e) => (/[a-z0-9][./-]\d|\d[./-][a-z]/i.test(e) ? [...parca(e), yazi(e).replace(/[./ -]/g, "")] : parca(e))), hep = [...adW, ...ekW];
    const kull = new Set<number>();
    let tutan = 0, puan = 0, zayif = 0, ozgu = false;
    for (const q of ara) {
      let en = 0, yer = -1;
      hep.forEach((w, i) => { if (kull.has(i)) return; const p = adUyar(q, w); const pp = p && i >= adW.length ? p - 0.5 : p; if (pp > en) { en = pp; yer = i; } });
      if (yer >= 0) { ozgu ||= !GENEL_AD.has(hep[yer]) && hep[yer].length > 1; kull.add(yer); tutan++; puan += en; if (en < 1.5) zayif++; }
    }
    if (!tutan) continue;
    let y = 0;
    for (const q of yan) { const i = hep.findIndex((w, j) => !kull.has(j) && adUyar(q, w) >= 2 && w.length >= 3); if (i >= 0) { kull.add(i); y++; } }
    const r: AdSonuc<T> = { disAd: ![...kull].some((i) => i < adW.length), kayit: k, tutan, puan: puan + y * 2, kesin: zayif === 0, ozgu, tamAd: adW.every((_, i) => kull.has(i)), yan: y };
    if (tutan === ara.length) tam.push(r); else kismi.push(r);
  }
  const sira = (a: AdSonuc<T>, b: AdSonuc<T>) => Number(b.kesin) - Number(a.kesin) || b.yan - a.yan || Number(b.tamAd) - Number(a.tamAd) || b.puan - a.puan || a.kayit.ad.localeCompare(b.kayit.ad, "tr");
  let t = tam.sort(sira);
  if (t.some((x) => x.kesin)) t = t.filter((x) => x.kesin);
  // "Kasım Yılmaz" sorulunca yalnız adında Kasım da geçenler
  const enYan = Math.max(0, ...t.map((x) => x.yan));
  if (enYan) t = t.filter((x) => x.yan === enYan);
  // iki ve daha çok sözcükle adın tamamı yazıldıysa o kayıt ("Ahmet Yılmaz" ↔ "Ahmet Yılmaz Ticaret")
  if (ara.length + enYan >= 2 && t.filter((x) => x.tamAd && x.kesin).length === 1) t = t.filter((x) => x.tamAd && x.kesin);
  return { tam: t, kismi: kismi.filter((x) => x.kesin && x.ozgu).sort((a, b) => b.tutan - a.tutan || sira(a, b)) };
}
