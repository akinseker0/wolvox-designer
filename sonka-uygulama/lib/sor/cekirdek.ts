// [MÜŞTERİ İSTEĞİ 2026-12-22] "Bir şey sor" çekirdeği: projeden bağımsız, tarayıcıda da sunucuda da çalışır.
// Başka projeye taşırken bu dosya aynen kalır; projeye özgü olan katalog (konular), nasıl yapılır listesi, varlik.ts ve sorgulardır.
//  - parcala(): soruyu Türkçe harfsiz sözcüklere ayırır (kesme işaretinden önceki kök ayrıca tutulur: "Ahmet'in" → ahmet)
//  - donemCoz(): sorudaki "bugün, geçen ay, mart, son 7 gün, 01.12.2026, cuma" gibi dönemi ve hangi sözcüklerden geldiğini bulur
//  - incele(): soruyu konularla karşılaştırır ve her konu için AÇIKLANAMAYAN sözcükleri verir. [2026-12-29] Ana kural budur: soruda konunun,
//    dönemin ve genel soru sözcüklerinin dışında bir sözcük kaldıysa cevap verilmez; isimle sorulan konuda o sözcükler kayıtlarda isim
//    olarak aranır, öteki konularda öneri gösterilir. Yanlış konuya güvenle cevap vermek, anlamadığını söylemekten kötüdür.

/** Bir konunun tanımı (projeye özgü katalog bu tipte yazılır). Kelimeler küçük harf ve Türkçe harfsizdir; ekli hâlleri kendiliğinden tutar,
 *  sonunda * olan kök her devamla tutar ("kes*" → kesilen, kestik), başında = olan yalnız aynen ("=acil" ≠ açılan). Kelime birden çok sözcük olabilir; araya
 *  başka sözcük girebiliyorsa + ile yazılır ("zaman+aldik"). */
export type SorguTanim = {
  id: string;
  baslik: string;
  /** Kavram grupları: her gruptan en az bir kelime soruda geçmeli */
  gruplar: string[][];
  /** Soruda geçebilecek, anlamı değiştirmeyen yan sözcükler */
  ek?: string[];
  /** Bunlardan biri geçerse bu konu değildir */
  degil?: string[];
  ornekler: string[];
  /** akis: dönem yoksa varsayilan (yoksa bugün); secmeli: dönem verilmezse dönemsiz cevap; yok: yalnız bugünkü durum */
  donem: "akis" | "secmeli" | "yok";
  varsayilan?: DonemKey;
  /** Yetkiler: herhangi biri yeterli */
  yetki: string[];
  /** Bunların ayrıca hepsi gerekir (ör. fiyat gösteren konu: prices.view) */
  yetkiHepsi?: string[];
  /** İsimle sorulan konu: soruda kalan sözcükler bu türden kayıtlarda aranır (cari, urun, personel...) */
  isim?: string;
  /** Birden çok kayıt uyarsa seçtirmeden hepsini listeler (ör. "filtreler stokta kaç tane") */
  coklu?: boolean;
  /** Yılı söylenmeyen ay ve gün: true = ileri tarihe bakan konu (vade, program), "iki" = iki yöne de; yoksa geçmiş */
  ileri?: boolean | "iki";
};
/** "Nasıl yapılır" sorusu: cevap kılavuzdaki bölümün adımları (konu: "slug#bölüm") ve işin yapıldığı sayfa */
export type NasilTanim = { id: string; baslik: string; gruplar: string[][]; ek?: string[]; degil?: string[]; konu: string; link: string; linkAd: string; yetki: string[]; ornekler: string[] };

export type DonemKey = "bugun" | "dun" | "yarin" | "buhafta" | "gecenhafta" | "gelecekhafta" | "buay" | "gecenay" | "gelecekay" | "buyil" | "gecenyil" | "aralik";
export type Donem = { key: DonemKey; bas: string; bit: string; etiket: string; /** Yılı ya da haftası söylenmedi ("ocakta", "cuma"): konu ileriye mi geçmişe mi bakıyorsa ona göre kaydırılır (donemYon) */ tekrar?: "yil" | "hafta" };

// ---- Yazı ----
const TR: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
const harfsiz = (s: string) => s.toLocaleLowerCase("tr-TR").normalize("NFC").replace(/i\u0307/g, "i").replace(/[çğıöşüâîû]/g, (c) => TR[c] ?? c);
/** "Bugünkü Ciro?" → "bugunku ciro" */
export function yazi(s: string): string {
  return harfsiz(s).replace(/['’`´]/g, "").replace(/[^a-z0-9./\s-]/g, " ").replace(/\s+/g, " ").trim();
}
/** t: sözcük (Türkçe harfsiz); kok: kesme işaretinden önceki kısım ("Ahmet'in" → ahmet) */
/** bilinen: konu sözcüklerinden biri olduğu kesin; başka bir sözcüğün yazım hatası sayılmaz ("bakiyesi" ≠ "bakımı") */
export type Sozcuk = { t: string; kok: string | null; ham: string; bilinen?: boolean; /** Konuşma dilindeki fiilin yazı hâli: "edicem" → edecegim, "bitiyo" → bitiyor (yalnız konu eşleştirmede) */ alt?: string[] };
// Bitişik yazılanlar: "nekadar", "kaçtane", "varmı", "buay"
const BITISIK: [RegExp, string][] = [[/\bnekadar/g, "ne kadar"], [/\bkac(tane|adet|para|kisi|gun)\b/g, "kac $1"], [/\b(var|yok)(mi|midir|miydi)\b/g, "$1 $2"], [/\bbu(ay|hafta|yil|sene)\b/g, "bu $1"], [/\bencok\b/g, "en cok"],
  [/\bkdr\b/g, "kadar"], [/\blazm\b/g, "lazim"], [/\bzamandi\b/g, "zaman"], [/\bzmn\b/g, "zaman"], [/\bnezaman/g, "ne zaman"], [/\bnasi\b/g, "nasil"], [/\bnoldu\b/g, "ne oldu"], [/\bnap(icam|cam|icaz|caz|iyoz|iyoruz|iyim|ayim)\b/g, "ne yapacagim"], [/\bexele\b/g, "excele"],
  [/\b([a-z]+(?:yorum|yoruz|lazim|gerek))(da|de)\b/g, "$1 $2"],
  // soru eki bitişik: "yaptımı", "kaldımı", "yapabiliyomuyum"
  [/\b([a-z]{2,}[iu]yo)(m[iu])(y[iu]m|y[iu]z|s[iu]n)\b/g, "$1r $2$3"], [/\b([a-z]+(?:[dt][iu][mk]?|m[iu]s|[iu]yor|[ea]cek|[ea]cak|bilir|lar|ler))(m[iu])(y[iu]m|y[iu]z|s[iu]n)?\b/g, "$1 $2$3"]];
// "Mavi Diş e", "Selin Koç un": ayrı yazılmış hâl ekleri
const AYRI_EK = new Set("e a i u si in un nin nun ye yi yu den dan nden ndan".split(" "));
/** Konuşma dilindeki eş anlamlılar (yalnız konu eşleştirmede; isim aramasında kullanılmaz) */
const ES_ANLAM: [RegExp, string][] = [[/^yolla/, "gonder"], [/^kaydir/, "ertele"], [/^otele/, "ertele"], [/^e[xks]+el/, "excel"], [/^foto(?!g)/, "fotograf"], [/^dukkan/, "magaza"], [/^[wv]h?ats?[ae]p/, "whatsapp"], [/^toptanci/, "tedarikci"], [/^(eleman|calisan|isci)(?=$|[iaeludn])/, "personel"], [/^parola/, "sifre"], [/^anlasma/, "sozlesme"], [/^pahali/, "fiyat"]];
export function parcala(soru: string): Sozcuk[] {
  // ham: cevapta gösterilen, yazıldığı hâliyle sözcük; kesmeyle ayrılmış ek yazılmaz ("Ahmet'in" → Ahmet)
  const eksiz = (h: string) => { const k = Math.max(...["'", "’", "`", "´"].map((x) => h.lastIndexOf(x))); return k > 0 && EK_ZINCIR.test(harfsiz(h.slice(k + 1))) ? h.slice(0, k) : h; };
  const hamlar = new Map(soru.split(/[\s,;!?()"“”:]+/).map((h) => [harfsiz(h).replace(/[^a-z0-9]/g, ""), eksiz(h.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""))]));
  let s = harfsiz(soru).replace(/[’`´]/g, "'");
  for (const [r, y] of BITISIK) s = s.replace(r, y);
  const out: Sozcuk[] = [];
  for (const h of s.split(/[\s,;!?()"“”:]+/)) {
    const [bas, ...son] = h.split("'");
    const temiz = (x: string) => x.replace(/[^a-z0-9./-]/g, "").replace(/^[./-]+|[./-]+$/g, "");
    const t = temiz(bas + son.join(""));
    if (t) out.push({ t, kok: son.length && temiz(bas) ? temiz(bas) : null, ham: hamlar.get(h.replace(/[^a-z0-9]/g, "")) ?? t, alt: esAnlam(t, yaziHali(t)) });
  }
  // "e fatura", "e arşiv" ek değildir
  return out.filter((s, i) => !(i > 0 && AYRI_EK.has(s.t) && !/^(fatura|arsiv|irsaliye|defter|imza|posta)/.test(out[i + 1]?.t ?? "")));
}
function esAnlam(t: string, alt?: string[]): string[] | undefined {
  const ek = [t, ...(alt ?? [])].flatMap((x) => ES_ANLAM.filter(([r]) => r.test(x)).map(([r, y]) => x.replace(r, y)));
  return ek.length ? [...(alt ?? []), ...ek] : alt;
}
function yaziHali(t0: string): string[] | undefined {
  const t = /[a-z](iyo|uyo)$/.test(t0) ? `${t0}r` : t0.replace(/([iu]yo)([mz])$/, (_, a: string, b: string) => `${a}ru${b}`);
  // "ekliyorum" → ekle-, "hazırlıyorum" → hazırla- (daralan ünlü)
  if (/l[iu]yor/.test(t)) return [t, t.replace(/l[iu]yor/, "leyor"), t.replace(/l[iu]yor/, "layor")];
  if (t !== t0) return [t];
  const y = t.match(/^(.{2,}?)[iu]?yc([ea])([mzk])$/);
  if (y) return [`${y[1]}${y[2]}y${y[2]}c${y[2]}${y[3] === "k" ? "k" : `gi${y[3]}`}`];
  const m = t.length >= 5 && t.match(/^(.{2,}?)[iu]?c([ea])([mzk])$/);
  return m ? [`${m[1]}${m[2]}c${m[2]}${m[3] === "k" ? "k" : `gi${m[3]}`}`] : undefined;
}
const kelimeOn = new Map<string, string[]>();
const kelimeler = (s: string): string[] => { let k = kelimeOn.get(s); if (!k) { k = s.split(" ").filter(Boolean); kelimeOn.set(s, k); } return k; };

/** Harf farkı (yer değiştirme tek hata sayılır): "membarn" ↔ "membran" = 1 */
export function mesafe(a: string, b: string, enCok = 2): number {
  if (Math.abs(a.length - b.length) > enCok) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
// Ad çekim ekleri (Türkçe harfsiz)
const EK_ATOM = "larin|lerin|lari|leri|lar|ler|imiz|umuz|iniz|unuz|miz|muz|niz|nuz|nin|nun|yla|yle|dan|den|tan|ten|nda|nde|ndan|nden|daki|deki|taki|teki|dir|dur|tir|tur|lik|luk|lig|lug|siz|suz|li|lu|si|su|yi|yu|ya|ye|na|ne|ni|nu|in|un|im|um|da|de|ta|te|la|le|ki|i|u|a|e|n|m";
const EK_ZINCIR = new RegExp(`^(?:${EK_ATOM}){1,5}$`);
export const ekMi = (s: string) => EK_ZINCIR.test(s);
/** Olumsuz fiil eki: "kesilmeyen" ≠ "kesilen" */
const OLUMSUZ = /m[ae](?:y[ae]n|y[ae]c|d[iu]|mis|z|yin|yiz)|mam|mem|miyor|muyor/;
const YUMUSAK: Record<string, string> = { k: "g", t: "d", p: "b" };

/** Sorudaki sözcük katalogdaki kelimeye uyuyor mu: 2 = aynı ya da ekli hâli, 1 = küçük yazım hatası, 0 = uymuyor.
 *  Yazım hatasında ilk harf tutmalı ve olumsuzluk değişmemeli. */
function uyar(t: string, w: string, hataOlur = true): 0 | 1 | 2 {
  if (w[0] === "=") return t === w.slice(1) ? 2 : 0;
  if (w.endsWith("*")) {
    const k = w.slice(0, -1);
    if (t.startsWith(k)) return OLUMSUZ.test(t.slice(Math.max(0, k.length - 1))) && !OLUMSUZ.test(k) && !/m[ae]?$/.test(k) ? 0 : 2;
    if (!hataOlur || k.length < 5 || t[0] !== k[0] || OLUMSUZ.test(t) !== OLUMSUZ.test(k)) return 0;
    return [k.length, k.length - 1, k.length + 1].some((n) => mesafe(t.slice(0, n), k, 1) <= 1) ? 1 : 0;
  }
  if (t === w) return 2;
  if (w.length >= 3 && t.length > w.length) {
    if (t.startsWith(w) && ekMi(t.slice(w.length))) return 2;
    const y = YUMUSAK[w[w.length - 1]];
    if (y && t.startsWith(w.slice(0, -1) + y) && /^[aeiu]/.test(t.slice(w.length)) && ekMi(t.slice(w.length))) return 2;
  }
  const tol = w.length >= 8 ? 2 : w.length >= 5 ? 1 : 0;
  if (!tol || !hataOlur || t[0] !== w[0] || t.length < 4 || OLUMSUZ.test(t) !== OLUMSUZ.test(w)) return 0;
  if (mesafe(t, w, tol) <= tol) return 1;
  // ekli hâlde yazım hatası: "tahsliatlar"
  for (let n = w.length - 1; n <= w.length + 1; n++) if (n < t.length && ekMi(t.slice(n)) && mesafe(t.slice(0, n), w, 1) <= 1) return 1;
  return 0;
}
/** Kelimenin (bir ya da birkaç sözcük) soruda geçtiği yerler: [başlangıç, uzunluk, nitelik] */
function gecer(tok: Sozcuk[], kelime: string, hataOlur = true): [number, number, 1 | 2][] {
  // "zaman+aldik": ayrı yerlerde de geçebilir ("en son ne zaman karbon filtre aldık")
  if (kelime.includes("+")) { const y = kelime.split("+").map((k) => gecer(tok, k, hataOlur)); return y.every((l) => l.length) ? y.flat() : []; }
  const ws = kelimeler(kelime), out: [number, number, 1 | 2][] = [];
  for (let i = 0; i + ws.length <= tok.length; i++) {
    let q: 0 | 1 | 2 = 2;
    for (let k = 0; k < ws.length && q; k++) {
      const s = tok[i + k];
      const p = Math.max(uyar(s.t, ws[k], hataOlur && !s.bilinen && (ws.length === 1 || ws[k].length >= 6)), ...(s.alt ?? []).map((a) => uyar(a, ws[k], false)), s.kok ? uyar(s.kok, ws[k], false) : 0) as 0 | 1 | 2;
      q = Math.min(q, p) as 0 | 1 | 2;
    }
    if (q) out.push([i, ws.length, q as 1 | 2]);
  }
  return out;
}

// ---- Genel soru sözcükleri: anlamı değiştirmez. Değiştirenler (en çok, iptal, hariç, neden, ortalama, ilk, göre...) bilerek yok. ----
const SORU = new Set(("ne nasil nasildir nedir neler nelerdir ki kadar kadari kadardir kac kaci kacar kacinci tane adet para lira tl mi midir miyim miyiz misin misiniz miydi mu var vardi varmis olan olanlar olanlari oldu oldugu olmus olacak olur "
  + "bana bize beni benim bizim bizdeki bende bizde ben biz sen siz goster gosterir gosterin gostersene listele listeler listelesene listesi liste listesini soyle soyler soylesene getir getirir neydi neymis liraydi kadardi hala halen falan filan aslinda diye lazim ya yaa cikiyor cikti cikmis kalmis gelmis kere kez sefer duruyor musunuz muyuz muyum gorebilir yaz yazar neresi neresidir ver verir versene bak bakar bakalim bul bulur "
  + "lutfen hangi hangisi hangileri hangileridir kim kimler kimlerdir kimin simdi simdilik suanda suan suanki toplam toplami toplamda toplaminda genel durum durumu durumda durumlar durumlari bilgi bilgisi bilgileri hakkinda icin ile ve veya ya da de "
  + "acaba merhaba selam slm mrb hey tesekkurler sagol abi hocam bir bi sey seyi seyler tutar tutari tutarlari tutuyor tutmus miktar miktari sayi sayisi sayilari ettik ettim etmisiz edildi ediyor yaptik yaptim yapmisiz yapilmis yapildi yapmis yapiyor "
  + "sirketin sirketimizin firmanin firmamizin isletmenin sonka sonkada programda sistemde sistemdeki kayitli bu o su sunlar bunlar ogren ogrenmek istiyorum isterim merak rapor raporu raporla ozet ozeti ayrinti detay detayi detayli hesapla cikar cikart "
  + "icinde icindeki arasinda arasindaki tarih tarihli tarihleri tarihinde tarihindeki arasi araligi geliyor donem donemi doneminde itibariyle itibariyla dahil peki yani iste hani hepsi ama").split(" "));
// Sohbet sözleri ("müşteri soruyor", "kapıda isteyeyim"): ne anlamı ne de "nasıl yapılır" niyetini değiştirir
const SOHBET = new Set("atar atsana soruyor sordu soruyorlar satacagim verecegim isteyeyim isteyecegim soyleyecegim soyleyeyim arayacagim kapidayim rica zahmet olmazsa".split(" "));
for (const w of SOHBET) SORU.add(w);
const SORU_COKLU = ["su an", "su anda", "su anki", "su ana kadar", "ne kadar", "ne durumda"];
/** "Nasıl yapılır" sorularının sözcükleri */
const NASIL_SORU = new Set(("ne nasil nasildir nereden nerden nereye nerede nerde neresi neresinden neresinde hangi menu menude menuden menusu menusunden ekran ekrandan ekranda sayfa sayfadan sayfada bolum bolumden yer yerden yeri yerden istiyorum istiyoruz isterim lazim gerek gerekir gerekiyor gerekli "
  + "mi miyim miyiz mu bana biri birini bir bi bu su ben biz benim icin ve ile ya da de peki acaba lutfen merhaba selam anlat anlatir misin soyle soyler goster gosterir yardim yardimci ol olur oluyor olacak olabilir yol yolu yontem adim adimlari sekilde sey seyi "
  + "programda programa programdan sonka sonkada sonkaya sistemde sisteme sistemden uygulamada var yok zorunda gerekirse bilmiyorum diye direkt burada burda buradan yine hala acaba muyuz muyum bulamadim bulamiyorum yapamadim yapamiyorum ogrenmek ogreneyim dogru once sonra simdi").split(" "));
const NASIL_FIIL = /^(yap(ar|il|iyor|a|ac|mak|ma|sam|sak|t|ip)|ed(er|il|iyor|ec|ey|ebil|ip)|et(mek|me|sem|tir)|olur|olmali|yaz(iyor|acag|ilir|il)|isle(n|r|y)|gir(iyor|ec|ilir)|bas(iyor|ar|il)|gor(ur|uyor|ebil|mek|un|eyim)|bak(ar|ab|mak|il|iyor)|bul(ur|un|mak|ab|uyor)|al(ir|in|abil|iyor|mak|acag))/;
const NASIL_NIYET = /^(nasil|nereden|nerden|nereye|nerede|nerde|neresi|istiyorum|istiyoruz|lazim|gerek|menu|neden|niye|yariyor|yarar|yolu)/;
const NASIL_FIIL_NIYET = /(mek|mak|ecegim|acagim|ecegiz|acagiz|iyorum|uyorum|ebilirim|abilirim|ebiliriz|abiliriz|eyim|ayim|elim|alim|sem|sam|ilir|ulur|elir|alir|inir|unur|erim|arim|irim|urum|meliyim|maliyim|meliyiz|maliyiz|meli|mali|ebiliyor|abiliyor|ebilir|abilir)$/;
/** Bir işin nasıl yapılacağı mı soruluyor ("fatura nasıl kesilir", "teklif vermek istiyorum") */
export function nasilNiyeti(hepsi: Sozcuk[]): boolean {
  const tok = hepsi.some((s) => /^(nasil|nereden|nerden|nereye)/.test(s.t)) ? hepsi : hepsi.filter((s) => !SOHBET.has(s.alt?.[0] ?? s.t));
  // "müşteri memnuniyeti nasıl": sondaki "nasıl" durumu sorar; "ne kadar KDV ödeyeceğiz": fiil eki miktar sorusunda niyet değildir
  const son = tok.length - 1, miktar = tok.some((s) => /^(kac|kadar)$/.test(s.t));
  return tok.some((s, i) => (NASIL_NIYET.test(s.t) && !(i === son && /^nasil(dir)?$/.test(s.t))) || (!miktar && s.t.length > 5 && NASIL_FIIL_NIYET.test(s.alt?.[0] ?? s.t)));
}

export type Inceleme = { id: string; tam: boolean; /** Açıklanamayan sözcüklerin sırası */ kalan: number[]; /** Konuya özgü ne kadar sözcük tuttu */ ozgul: number; /** Konu kelimesi sayılan dönem sözcükleri ("yıllık izin") */ konuDonem: number[]; /** Yan sözcük sayılan ama isimde de olabilecekler */ yan: number[] };
type Tanim = { id: string; baslik: string; gruplar: string[][]; ek?: string[]; degil?: string[] };

/** Soruyu bir konuyla karşılaştırır. donemMaske: dönemden gelen sözcükler. */
export function incele(tok: Sozcuk[], q: Tanim, donemMaske: Set<number>, nasil = false): Inceleme | null {
  if (q.degil?.some((w) => gecer(tok, w, false).length)) return null;
  const tuttu = new Map<number, number>();
  let grup = 0;
  for (const g of q.gruplar) {
    let var_ = false;
    for (const w of g) for (const [i, n, p] of gecer(tok, w)) { var_ = true; for (let k = i; k < i + n; k++) tuttu.set(k, Math.max(tuttu.get(k) ?? 0, p === 2 ? 4 : 2)); }
    if (var_) grup++;
  }
  if (q.gruplar.length && !grup) return null;
  const ozgul = [...tuttu.values()].reduce((a, b) => a + b, 0) + grup * 0.5;
  const ek = new Set<number>();
  for (const w of q.ek ?? []) for (const [i, n] of gecer(tok, w)) for (let k = i; k < i + n; k++) ek.add(k);
  const genel = new Set<number>();
  if (!nasil) for (const w of SORU_COKLU) for (const [i, n] of gecer(tok, w, false)) for (let k = i; k < i + n; k++) genel.add(k);
  const kalan = tok.map((_, i) => i).filter((i) => {
    if (tuttu.has(i) || ek.has(i) || genel.has(i)) return false;
    const t = tok[i].t, a = [t, ...(tok[i].alt ?? [])];
    return nasil ? !(NASIL_SORU.has(t) || a.some((x) => NASIL_FIIL.test(x))) : !(SORU.has(t) || a.some((x) => SORU.has(x)) || donemMaske.has(i));
  });
  return { id: q.id, tam: grup === q.gruplar.length, kalan, ozgul: ozgul + ek.size * 0.25, konuDonem: [...donemMaske].filter((i) => tuttu.has(i)), yan: [...ek].filter((i) => !tuttu.has(i) && !donemMaske.has(i)) };
}

// ---- Uzun, sohbet diliyle yazılan sorular ----
// Konuşmaya eşlik eden, soruyu değiştirmeyen sözcükler
const DOLGU = new Set(("hemen yine galiba sanirim herhalde zaten artik bile onun onu ona onda ondan onlar onlarin bunun bunu buna sunu suna adam adamin adama birisi birine birinin flan falan biraz bayagi valla vallahi yav yahu kardesim canim oradan ordan oraya burdan buraya ekipte ara aralar arada hani soyle "
  + "yeter bari madem ya ozellikle direk gercekten tam tek seferde sirayla ugrasmadan kolayca bizimki bizimkiler gunlerde").split(" "));
// Anlamı değiştiren ya da başka bir şey soran fiiller atılmaz
const ANLAMLI = /^(art|azal|degis|yuksel|dus|geci|bekle|iade|iptal|sil|don|unut|kayb|karsilas|bozul|ertel|kapa|acil|ac|bit|kalm|kalan|onayla|reddet|say|birles|ayir|bol|ekle|cik|gir|ode|al|ver|sat|kes|gel|git|gonder|yatir|topla|harca|kazan)/;
const FIIL_SON = /(?:[iu]yor(?:um|uz|sun|lar|du|mus)?|[dt][iu](?:m|k|niz|lar|ler)?|m[iu]s(?:[iu]m|[iu]z|[iu]k|t[iu]k?|ler|lar)?|[ea]c[ae][kg][a-z]*|[ae]y[iu]m|[ae]l[iu]m|s[iu]n(?:lar|ler)?|[iu]rken|[ae]rken|[iu]nca|m[ae]m)$/;
const AD_GIBI = new Set("hamdi necati hayati mehdi nejdi hadi sadi avdi rustu rusdi hikmeti yasin mersin muhsin tahsin ersin huseyin selim halim salim kerim ibrahim meryem ekrem erdem bacak bicak kucak".split(" "));
/** Atılınca soru değişmeyen sözcük mü: "müşteri soruyor", "hemen verebilir miyim". Programın bildiği sözcükler, olumsuzlar ve isim olabilecekler atılmaz. */
export function atilir(s: Sozcuk): boolean {
  if (s.kok || /\d/.test(s.t)) return false;
  if (DOLGU.has(s.t)) return true;
  const t = s.alt?.[0] ?? s.t;
  return t.length >= 5 && !s.bilinen && !AD_GIBI.has(s.t) && !OLUMSUZ.test(t) && !ANLAMLI.test(t) && FIIL_SON.test(t);
}
/** Sorunun bir parçasını tek başına cevaplamayı yasaklayan sözcükler */
export const SINIRLAYAN = /^(haric|disinda|sadece|yalniz|yalnizca|degil|gore|karsilastir|kiyasla|fark|farki|ortalama|neden|niye|niçin|nicin|olmayan|olmadan|sence|tahmin|yuzde|oran|orani|ayri|yoksa)/;

/** Konuların bütün sözcükleri: soruda bunlardan biri doğru yazılmışsa yazım hatası aranmaz */
export function sozlukYap(l: Tanim[]): string[] {
  return [...new Set(l.flatMap((q) => [...q.gruplar.flat(), ...(q.ek ?? [])]).flatMap((w) => w.split(/[ +]/)).map((w) => w.replace(/^=/, "")).filter((w) => w.length >= 4))];
}
export function isaretle(tok: Sozcuk[], sozluk: string[]): Sozcuk[] {
  return tok.map((s) => (s.t.length >= 4 && (SORU.has(s.t) || sozluk.some((w) => uyar(s.t, w, false) === 2)) ? { ...s, bilinen: true } : s));
}

/** Öneri sıralaması: en çok sözcüğü tutan konular */
export function yakinKonular<T extends Tanim>(tok: Sozcuk[], list: T[], donemMaske: Set<number>, nasil: (q: T) => boolean): T[] {
  return list.map((q) => ({ q, r: incele(tok, q, donemMaske, nasil(q)) }))
    .filter((x): x is { q: T; r: Inceleme } => !!x.r && x.q.gruplar.length > 0 && (x.r.tam ? x.r.kalan.length <= 4 : x.r.ozgul >= 4 && x.r.kalan.length <= 1))
    .sort((a, b) => Number(b.r.tam) - Number(a.r.tam) || (b.r.ozgul - b.r.kalan.length) - (a.r.ozgul - a.r.kalan.length))
    .map((x) => x.q);
}

/** Yazarken öneri (tarayıcıda): başlık ve örnek sorularda, yazılan her sözcükle başlayan sözcük geçen konular */
export type OneriKonu = { id: string; baslik: string; ornek: string; ara: string };
export function oner(soru: string, list: OneriKonu[], adet = 4): OneriKonu[] {
  const tok = yazi(soru).split(" ").filter((t) => t.length >= 2 && !SORU.has(t));
  if (!tok.length) return [];
  return list.map((q) => ({ q, p: tok.filter((t) => ` ${q.ara}`.includes(` ${t}`)).length }))
    .filter((x) => x.p === tok.length).slice(0, adet).map((x) => x.q);
}

// ---- Dönem ----
const DAY = 86400000;
const gun = (iso: string, k: number) => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d) + k * DAY).toISOString().slice(0, 10); };
const haftaBasi = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); const wd = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; return gun(iso, -wd); };
const p2 = (x: number) => String(x).padStart(2, "0");
const ayBasi = (y: number, m: number) => { const t = new Date(Date.UTC(y, m - 1, 1)); return `${t.getUTCFullYear()}-${p2(t.getUTCMonth() + 1)}-01`; };
export const AYLAR = ["ocak", "subat", "mart", "nisan", "mayis", "haziran", "temmuz", "agustos", "eylul", "ekim", "kasim", "aralik"];
const AY_AD = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const tarihYaz = (iso: string) => iso.split("-").reverse().join(".");

/** "ocakta vadesi gelen çek" (aralıkta sorulunca) gelecek ocak, "hafta sonu açılan servis" geçen hafta sonudur */
export function donemYon(d: Donem, bugun: string, ileri: boolean): Donem {
  if (!d.tekrar || (ileri ? d.bit >= bugun : d.bas <= bugun)) return d;
  if (d.tekrar === "hafta") { const f = ileri ? 7 : -7, bas = gun(d.bas, f), bit = gun(d.bit, f); return { ...d, bas, bit, etiket: d.etiket.replace(tarihYaz(d.bas), tarihYaz(bas)) }; }
  const y = Number(d.bas.slice(0, 4)), yy = y + (ileri ? 1 : -1), bas = `${yy}${d.bas.slice(4)}`;
  return { ...d, bas, bit: d.bas === d.bit ? bas : gun(ayBasi(yy, Number(d.bas.slice(5, 7)) + 1), -1), etiket: d.etiket.replace(String(y), String(yy)) };
}

/** Hazır dönem: bas ve bit dahil (YYYY-MM-DD) */
export function donemYap(key: DonemKey, bugun: string): Donem {
  const [y, m] = bugun.split("-").map(Number);
  const ay = (yy: number, mm: number, etiket: string): Donem => { const b = ayBasi(yy, mm); return { key, bas: b, bit: gun(ayBasi(yy, mm + 1), -1), etiket }; };
  switch (key) {
    case "dun": return { key, bas: gun(bugun, -1), bit: gun(bugun, -1), etiket: "Dün" };
    case "yarin": return { key, bas: gun(bugun, 1), bit: gun(bugun, 1), etiket: "Yarın" };
    case "buhafta": { const b = haftaBasi(bugun); return { key, bas: b, bit: gun(b, 6), etiket: "Bu hafta" }; }
    case "gecenhafta": { const b = gun(haftaBasi(bugun), -7); return { key, bas: b, bit: gun(b, 6), etiket: "Geçen hafta" }; }
    case "gelecekhafta": { const b = gun(haftaBasi(bugun), 7); return { key, bas: b, bit: gun(b, 6), etiket: "Gelecek hafta" }; }
    case "buay": return ay(y, m, "Bu ay");
    case "gecenay": return ay(y, m - 1, "Geçen ay");
    case "gelecekay": return ay(y, m + 1, "Gelecek ay");
    case "buyil": return { key, bas: `${y}-01-01`, bit: `${y}-12-31`, etiket: `${y} yılı` };
    case "gecenyil": return { key, bas: `${y - 1}-01-01`, bit: `${y - 1}-12-31`, etiket: `${y - 1} yılı` };
    case "aralik": return { key, bas: bugun, bit: bugun, etiket: tarihYaz(bugun) };
    default: return { key: "bugun", bas: bugun, bit: bugun, etiket: "Bugün" };
  }
}
/** İki tarih arası (yanlış sıradaysa çevrilir); 5 yıldan uzunsa null */
export function aralikYap(bas: string, bit: string): Donem | null {
  const ok = (x: string) => /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x)) && new Date(`${x}T00:00:00Z`).toISOString().slice(0, 10) === x;
  if (!ok(bas) || !ok(bit)) return null;
  if (bas > bit) [bas, bit] = [bit, bas];
  if (Date.parse(bit) - Date.parse(bas) > 5 * 366 * DAY) return null;
  return { key: "aralik", bas, bit, etiket: bas === bit ? tarihYaz(bas) : `${tarihYaz(bas)} – ${tarihYaz(bit)}` };
}

const SAYI: Record<string, number> = { bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, onbes: 15, yirmi: 20, otuz: 30, altmis: 60, doksan: 90 };
const GUNLER = ["pazartesi", "sali", "carsamba", "persembe", "cuma", "cumartesi", "pazar"];
const GUN_AD = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const BIRIM = /^(gun|hafta|ay|yil|sene)(?:luk|lik|un|in|nin|ku|ki|de|da|den|dan|deki|daki|si|i|u|a|e|ya|ye|inda|unde|larda|lerde)?$/;
const birim = (t: string | undefined) => { const m = t?.match(BIRIM); return m ? (m[1] === "sene" ? "yil" : m[1]) as "gun" | "hafta" | "ay" | "yil" : null; };
const ayNo = (t: string | undefined) => { if (!t) return -1; return AYLAR.findIndex((a) => t === a || (t.startsWith(a) && ekMi(t.slice(a.length)) && t.length - a.length <= 4)); };
const sayi = (t: string | undefined) => (t && /^\d{1,3}$/.test(t) ? Number(t) : t ? SAYI[t] : undefined);

/** Sorudaki dönem ve onu veren sözcüklerin sırası. Yalnız ilk dönem okunur; ikincisi açıklanmamış kalır ("bu ay geçen aya göre" cevaplanmaz). */
export function donemCoz(tok: Sozcuk[], bugun: string): { donem: Donem | null; maske: Set<number> } {
  const w = (i: number) => tok[i]?.kok ?? tok[i]?.t;
  const T = (i: number) => tok[i]?.t;
  const [Y, M] = bugun.split("-").map(Number);
  const sonuc = (donem: Donem | null, i: number, n: number) => ({ donem, maske: new Set(Array.from({ length: n }, (_, k) => i + k)) });
  // tarihler: 01.12.2026, 1/12/2026, 2026-12-01, 15.12
  const tarih = (t: string | undefined) => {
    const m = t?.match(/^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{4}|\d{2}))?$/), k = t?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (k) return t!;
    return m && +m[2] >= 1 && +m[2] <= 12 && +m[1] >= 1 && +m[1] <= 31 ? `${m[3] ? (m[3].length === 2 ? `20${m[3]}` : m[3]) : Y}-${p2(+m[2])}-${p2(+m[1])}` : null;
  };
  // "1 ekim ile 15 kasım arası"
  const ag = tok.map((_, i) => ({ i, g: Number(T(i - 1)), a: ayNo(w(i)) })).filter((x) => x.i > 0 && x.a >= 0 && x.g >= 1 && x.g <= 31);
  if (ag.length >= 2) {
    const [b, s] = ag, yil = Number(tok.map((_, i) => w(i)).find((x) => /^20\d\d$/.test(x ?? "")) ?? Y), iso = (x: typeof b) => `${yil}-${p2(x.a + 1)}-${p2(x.g)}`;
    const r = aralikYap(iso(b), iso(s));
    if (r) return { donem: r, maske: new Set([b.i - 1, b.i, s.i - 1, s.i, ...tok.map((x, i) => (x.t === String(yil) ? i : -1)).filter((i) => i >= 0)]) };
  }
  const ts = tok.map((_, i) => ({ i, d: tarih(w(i)) })).filter((x): x is { i: number; d: string } => !!x.d);
  if (ts.length) {
    const iki = ts.length >= 2, r = aralikYap(ts[0].d, ts[iki ? 1 : 0].d);
    if (r) return { donem: r, maske: new Set(ts.slice(0, 2).map((x) => x.i)) };
  }
  for (let i = 0; i < tok.length; i++) {
    const t = T(i), t1 = T(i + 1), t2 = T(i + 2);
    // son 7 gün, son üç ay, son hafta
    if (t === "son" || t === "onumuzdeki" || t === "gelecek") {
      const k = sayi(t1), b = birim(k ? t2 : t1);
      if (b && (k || t === "son")) {
        const kk = Math.max(1, k ?? 1), g = Math.min(1826, b === "gun" ? kk : b === "hafta" ? kk * 7 : b === "ay" ? kk * 30 : kk * 365);
        if (!(t === "son" && !k && b === "gun")) {
          const ad = `${kk} ${b === "gun" ? "gün" : b === "yil" ? "yıl" : b}`;
          return sonuc(t === "son" ? { key: "aralik", bas: gun(bugun, -(g - 1)), bit: bugun, etiket: `Son ${ad}` } : { key: "aralik", bas: bugun, bit: gun(bugun, g), etiket: `Önümüzdeki ${ad}` }, i, k ? 3 : 2);
        }
      }
    }
    // 3 gün önce / sonra, 10 gün içinde
    if (sayi(t) && birim(t1) === "gun" && (t2 === "once" || t2 === "onceki" || t2 === "sonra" || t2 === "icinde")) {
      const k = sayi(t)!;
      if (t2 === "icinde") return sonuc({ key: "aralik", bas: bugun, bit: gun(bugun, k), etiket: `${k} gün içinde` }, i, 3);
      const g = gun(bugun, t2 === "sonra" ? k : -k); return sonuc({ key: "aralik", bas: g, bit: g, etiket: tarihYaz(g) }, i, 3);
    }
    // ayın / yılın başından beri
    if ((birim(t) === "ay" || birim(t) === "yil") && (t1 === "basindan" || t1 === "basi") || t === "yilbasindan" || t === "aybasindan") {
      const y = t.startsWith("yil"), tek = /basindan$/.test(t), n = (tek ? 1 : 2);
      let uz = n; while (["beri", "bu", "yana", "itibaren", "bugune", "simdiye"].includes(T(i + uz) ?? "")) uz++;
      return sonuc({ key: "aralik", bas: y ? `${Y}-01-01` : ayBasi(Y, M), bit: bugun, etiket: y ? "Yıl başından beri" : "Ay başından beri" }, i, uz);
    }
    const once = ["gecen", "gecenki", "onceki", "evvelki"].includes(t), sonra = ["gelecek", "onumuzdeki", "sonraki"].includes(t), bu = t === "bu";
    if (t1 && (once || sonra || bu)) {
      const b = birim(t1);
      if (b === "gun" && bu) return sonuc(donemYap("bugun", bugun), i, 2);
      if (b === "gun" && t !== "gecen" && once) { const g = gun(bugun, -2); return sonuc({ key: "aralik", bas: g, bit: g, etiket: tarihYaz(g) }, i, 2); }
      if (b === "hafta") { const x = t2 === "sonu" || t2 === "sonunda" || t2 === "sonuna"; const d = donemYap(once ? "gecenhafta" : sonra ? "gelecekhafta" : "buhafta", bugun); return x ? sonuc({ ...d, key: "aralik", bas: gun(d.bas, 5), etiket: `${d.etiket} sonu` }, i, 3) : sonuc(d, i, 2); }
      if (b === "ay") return sonuc(donemYap(once ? "gecenay" : sonra ? "gelecekay" : "buay", bugun), i, 2);
      // "geçen yıl kasım satışı"; ardından bilinmeyen sözcük geliyorsa isimdir ("bu yıl Kasım Yılmaz")
      const ya = b === "yil" && !sonra ? ayNo(w(i + 2)) : -1;
      if (ya >= 0 && (!tok[i + 3] || /[dt]a(ki|n)?$/.test(T(i + 2)!) || tok[i + 3].bilinen || SORU.has(tok[i + 3].t) || birim(T(i + 3)) === "ay")) {
        const yy = once ? Y - 1 : Y;
        return sonuc({ key: "aralik", bas: ayBasi(yy, ya + 1), bit: gun(ayBasi(yy, ya + 2), -1), etiket: `${AY_AD[ya]} ${yy}` }, i, birim(T(i + 3)) === "ay" ? 4 : 3);
      }
      if (b === "yil" && !sonra) return sonuc(donemYap(once ? "gecenyil" : "buyil", bugun), i, 2);
      if (b === "yil") return sonuc({ key: "aralik", bas: `${Y + 1}-01-01`, bit: `${Y + 1}-12-31`, etiket: `${Y + 1} yılı` }, i, 2);
      if (bu && ["sabah", "aksam", "oglen"].includes(t1)) return sonuc(donemYap("bugun", bugun), i, 2);
      const gi = GUNLER.indexOf(w(i + 1) ?? "");
      if (gi >= 0) {
        const bugunGi = (new Date(`${bugun}T00:00:00Z`).getUTCDay() + 6) % 7;
        const fark = once ? -(((bugunGi - gi + 6) % 7) + 1) : sonra ? ((gi - bugunGi + 6) % 7) + 1 : gi - bugunGi;
        const g = gun(bugun, fark); return sonuc({ key: "aralik", bas: g, bit: g, etiket: `${GUN_AD[gi]} ${tarihYaz(g)}` }, i, t2 === "gunu" || t2 === "gununde" ? 3 : 2);
      }
    }
    // "bugüne kadar", "şimdiye dek": bütün geçmiş (en çok beş yıl)
    if (["bugune", "simdiye", "gunumuze"].includes(t) && ["kadar", "dek", "degin"].includes(t1 ?? "")) return sonuc({ key: "aralik", bas: `${Y - 4}-01-01`, bit: bugun, etiket: `${Y - 4} başından bugüne` }, i, 2);
    if (t === "haftaya") return sonuc(donemYap("gelecekhafta", bugun), i, 1);
    if (birim(t) === "hafta" && (t1 === "sonu" || t1 === "sonunda")) { const d = donemYap("buhafta", bugun); return sonuc({ ...d, key: "aralik", bas: gun(d.bas, 5), etiket: "Hafta sonu", tekrar: "hafta" }, i, 2); }
    if (t === "gunluk") return sonuc(donemYap("bugun", bugun), i, 1);
    if (t === "haftalik") return sonuc(donemYap("buhafta", bugun), i, 1);
    if (t === "aylik") return sonuc(donemYap("buay", bugun), i, 1);
    if (t === "yillik") return sonuc(donemYap("buyil", bugun), i, 1);
    // ay adı (+ gün, + yıl): "mart", "kasım 2025", "15 aralık"; "tarih aralığı" ay değildir
    const a = ayNo(w(i));
    if (a >= 0 && !(a === 11 && /^aralig/.test(t))) {
      const yil = (x: string | undefined) => (x && /^20\d\d$/.test(x) ? Number(x) : null);
      const y1 = yil(t1 && w(i + 1)), y0 = yil(T(i - 1)), g0 = i > 0 && /^\d{1,2}$/.test(T(i - 1) ?? "") ? Number(T(i - 1)) : null;
      const yy = y1 ?? y0 ?? Y;
      if (g0 && g0 >= 1 && g0 <= 31) { const g = `${yy}-${p2(a + 1)}-${p2(g0)}`; const r = aralikYap(g, g); if (r) return sonuc(y1 ? r : { ...r, tekrar: "yil" }, i - 1, y1 ? 3 : 2); }
      const ek = birim(T(i + (y1 ? 2 : 1))) === "ay" ? 1 : 0;
      const b = ayBasi(yy, a + 1);
      return sonuc({ key: "aralik", bas: b, bit: gun(ayBasi(yy, a + 2), -1), etiket: `${AY_AD[a]} ${yy}`, ...(y1 || y0 ? {} : { tekrar: "yil" as const }) }, y0 && !y1 ? i - 1 : i, 1 + (y1 || y0 ? 1 : 0) + ek);
    }
    // "3. çeyrek", "ilk çeyrek"
    const cy = t1 && /^ceyre[kg]/.test(t1) ? (t === "ilk" ? 1 : t === "son" ? 4 : sayi(t)) : null;
    if (cy && cy >= 1 && cy <= 4) return sonuc({ key: "aralik", bas: ayBasi(Y, cy * 3 - 2), bit: gun(ayBasi(Y, cy * 3 + 1), -1), etiket: `${Y} ${cy}. çeyrek` }, i, 2);
    const yl = t.match(/^(20\d\d)(?:d[ae]n?|t[ae]n?|n?[iu]n|y?[iu]|d[ae]ki|t[ae]ki)?$/)?.[1];
    if (yl) return sonuc({ key: "aralik", bas: `${yl}-01-01`, bit: `${yl}-12-31`, etiket: `${yl} yılı` }, i, birim(t1) === "yil" ? 2 : 1);
    if (["evvelsi", "evelsi"].includes(t)) { const g = gun(bugun, -2); return sonuc({ key: "aralik", bas: g, bit: g, etiket: tarihYaz(g) }, i, birim(t1) === "gun" ? 2 : 1); }
    if ((t === "obur" || t === "ertesi") && birim(t1) === "gun") { const g = gun(bugun, 2); return sonuc({ key: "aralik", bas: g, bit: g, etiket: tarihYaz(g) }, i, 2); }
    if (["dun", "dunku", "dunun", "dunki", "dune"].includes(t)) return sonuc(donemYap("dun", bugun), i, 1);
    if (["yarin", "yarinki", "yarinin", "yarina"].includes(t)) return sonuc(donemYap("yarin", bugun), i, 1);
    if (["bugun", "bugunku", "bugunun", "bugunki", "bugune"].includes(t)) return sonuc(donemYap("bugun", bugun), i, 1);
    const gi = GUNLER.findIndex((g) => w(i) === g || (T(i)?.startsWith(g) && ["ye", "ya", "si", "yi", "gunu", "ya"].includes(T(i)!.slice(g.length))));
    if (gi >= 0) { const g = gun(haftaBasi(bugun), gi); return sonuc({ key: "aralik", bas: g, bit: g, etiket: `${GUN_AD[gi]} ${tarihYaz(g)}`, tekrar: "hafta" }, i, t1 === "gunu" || t1 === "gununde" ? 2 : 1); }
  }
  return { donem: null, maske: new Set() };
}

/** Yapay zekaya gönderilen talimat: yalnız sorgu listesi ve bugünün tarihi gider, firmanın hiçbir verisi gitmez */
export function yzTalimat(katalog: SorguTanim[], bugun: string): string {
  return [
    "Bir işletme programının soru kutususun. Kullanıcının Türkçe sorusunu aşağıdaki hazır sorgulardan birine eşle.",
    "Hesap yapma, rakam uydurma; yalnız hangi sorgunun ve hangi tarih aralığının istendiğini seç.",
    `Bugün: ${bugun} (Türkiye saati).`,
    "Sorgular (id: ne gösterir | örnek sorular):",
    ...katalog.map((q) => `- ${q.id}: ${q.baslik} | ${q.ornekler.join("; ")}`),
    "Cevabın yalnız şu JSON olsun, başka hiçbir şey yazma:",
    '{"sorgu": "<id ya da null>", "bas": "<YYYY-MM-DD ya da null>", "bit": "<YYYY-MM-DD ya da null>"}',
    "Soru bir tarih ya da dönem belirtmiyorsa bas ve bit null olsun. Hiçbir sorguya uymuyorsa sorgu null olsun.",
  ].join("\n");
}
/** Yapay zeka cevabındaki JSON'u okur ve katalogla doğrular */
export function yzCevapOku(metin: string, katalog: SorguTanim[]): { id: string | null; donem: Donem | null } | null {
  const m = metin.match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const j = JSON.parse(m[0]) as { sorgu?: unknown; bas?: unknown; bit?: unknown };
    const id = typeof j.sorgu === "string" && katalog.some((q) => q.id === j.sorgu) ? j.sorgu : null;
    const donem = typeof j.bas === "string" && typeof j.bit === "string" ? aralikYap(j.bas, j.bit) : typeof j.bas === "string" ? aralikYap(j.bas, j.bas) : null;
    return { id, donem };
  } catch { return null; }
}
