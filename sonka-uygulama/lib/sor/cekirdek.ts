// [MÜŞTERİ İSTEĞİ 2026-12-22] "Bir şey sor" çekirdeği: projeden bağımsız, tarayıcıda da sunucuda da çalışır.
// Başka projeye taşırken bu dosya aynen kalır; projeye özgü olan yalnız katalog (sorgu listesi) ve sorgu fonksiyonlarıdır.
//  - yazi(): Türkçe harfleri sadeleştirir, küçük harfe çevirir
//  - donemBul(): sorudaki "bugün, dün, bu hafta, geçen ay, mart, son 7 gün, 01.12.2026" gibi dönemi bulur
//  - eslestir(): soruyu katalogdaki sorgularla karşılaştırır (anahtar kelime + yazım hatası toleransı)

/** Bir sorgunun tanımı (projeye özgü katalog bu tipte yazılır). */
export type SorguTanim = {
  id: string;
  baslik: string;
  /** Kavram grupları: her gruptan en az bir kelime soruda geçmeli. Kelime birden çok sözcükten oluşabilir. */
  gruplar: string[][];
  /** Yapay zekaya ve öneri listesine örnek sorular */
  ornekler: string[];
  /** akis: dönem yoksa bugün; secmeli: dönem verilmezse dönemsiz (toplam) cevap; yok: dönem kullanılmaz */
  donem: "akis" | "secmeli" | "yok";
  /** Dönem verilmezse akış sorgusu için varsayılan (yoksa bugün) */
  varsayilan?: DonemKey;
  /** Yetkiler: herhangi biri yeterli */
  yetki: string[];
};

export type DonemKey = "bugun" | "dun" | "yarin" | "buhafta" | "gecenhafta" | "gelecekhafta" | "buay" | "gecenay" | "gelecekay" | "buyil" | "gecenyil" | "aralik";
export type Donem = { key: DonemKey; bas: string; bit: string; etiket: string };

const TR: Record<string, string> = { ç: "c", ğ: "g", ı: "i", i̇: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
/** "Bugünkü Ciro?" → "bugunku ciro" */
export function yazi(s: string): string {
  return s.toLocaleLowerCase("tr-TR").replace(/[çğıöşüâîû]|i̇/g, (c) => TR[c] ?? c).replace(/['’`]/g, "").replace(/[^a-z0-9./\s-]/g, " ").replace(/\s+/g, " ").trim();
}
const kelimeler = (s: string) => yazi(s).split(" ").filter(Boolean);

function mesafe(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
/** Sorudaki bir sözcük, katalogdaki bir kelimeye uyuyor mu: 2 = aynı ya da ekli hâli (alacak → alacaklar), 1 = küçük yazım hatası, 0 = uymuyor.
 *  Yazım hatası yalnız ilk harf tutuyorsa ve tek sözcüklü kelimede sayılır (tahsilat ≠ hasılat, gelen ≠ geçen). */
function uyar(t: string, w: string, hataOlur = true): 0 | 1 | 2 {
  if (t === w) return 2;
  if (w.length >= 4 && t.startsWith(w) && t.length - w.length <= 6) return 2;
  const tol = w.length >= 7 ? 2 : w.length >= 5 ? 1 : 0;
  if (!tol || !hataOlur || t[0] !== w[0]) return 0;
  // ekli hâlde yazım hatası: sözcüğün başını karşılaştır
  return mesafe(t, w) <= tol || (t.length > w.length && mesafe(t.slice(0, w.length), w) <= tol) ? 1 : 0;
}
/** Kelime (bir ya da birkaç sözcük) soruda geçiyorsa puanı (sözcük başına 2 ya da 1), geçmiyorsa 0 */
function gecer(tok: string[], kelime: string): number {
  const ws = kelimeler(kelime);
  let best = 0;
  for (let i = 0; i + ws.length <= tok.length; i++) {
    const p = ws.map((w, k) => uyar(tok[i + k], w, ws.length === 1));
    if (p.every((x) => x > 0)) best = Math.max(best, p.reduce<number>((a, b) => a + b, 0));
  }
  return best;
}

export type Eslesme = { id: string; puan: number; tam: boolean };
/** Soruyu katalogla karşılaştırır; tam eşleşenler (her grup tuttu) önde, sonra kısmi eşleşenler. */
export function eslestir(soru: string, katalog: SorguTanim[]): Eslesme[] {
  const tok = kelimeler(soru);
  const out: Eslesme[] = [];
  for (const q of katalog) {
    let tutan = 0, puan = 0;
    for (const g of q.gruplar) {
      const best = Math.max(0, ...g.map((k) => gecer(tok, k)));
      if (best) { tutan++; puan += best; }
    }
    // başlığın kendisi de yazılmış olabilir ("acil servis işleri")
    const bas = kelimeler(q.baslik).filter((w) => w.length >= 3);
    const basTutan = bas.filter((w) => tok.some((t) => uyar(t, w) > 0)).length;
    if (!tutan && !basTutan) continue;
    const tam = tutan === q.gruplar.length;
    out.push({ id: q.id, tam, puan: (tam ? 100 : 0) + tutan * 10 + puan + basTutan });
  }
  return out.sort((a, b) => b.puan - a.puan);
}

/** Yazarken öneri: başlık ve örneklerde geçen sözcüklerle en yakın sorgular */
export function oner(soru: string, katalog: SorguTanim[], adet = 5): SorguTanim[] {
  const tok = kelimeler(soru).filter((t) => t.length >= 2);
  if (!tok.length) return [];
  const e = eslestir(soru, katalog);
  const ids = new Set(e.map((x) => x.id));
  const sirali = e.map((x) => katalog.find((q) => q.id === x.id)!);
  // eşleşmeyen sorgular için başlıkta yazılanın başı geçiyor mu ("tah" → Tahsilat)
  const son = tok[tok.length - 1];
  for (const q of katalog) if (!ids.has(q.id) && son.length >= 2 && kelimeler(q.baslik + " " + q.ornekler.join(" ")).some((w) => w.startsWith(son))) sirali.push(q);
  return sirali.slice(0, adet);
}

// ---- Dönem ----
const DAY = 86400000;
const gun = (iso: string, k: number) => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d) + k * DAY).toISOString().slice(0, 10); };
const haftaBasi = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); const wd = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; return gun(iso, -wd); };
const p2 = (x: number) => String(x).padStart(2, "0");
const ayBasi = (y: number, m: number) => { const t = new Date(Date.UTC(y, m - 1, 1)); return `${t.getUTCFullYear()}-${p2(t.getUTCMonth() + 1)}-01`; };
const AYLAR = ["ocak", "subat", "mart", "nisan", "mayis", "haziran", "temmuz", "agustos", "eylul", "ekim", "kasim", "aralik"];
const AY_AD = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const tarihYaz = (iso: string) => iso.split("-").reverse().join(".");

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

/** Sorudaki dönem; yoksa null. Bulunan dönem sözcükleri eşleştirmeyi etkilemez (katalogda yok). */
export function donemBul(soru: string, bugun: string): Donem | null {
  const s = ` ${yazi(soru)} `;
  const tok = s.trim().split(" ");
  const has = (...w: string[]) => w.some((x) => tok.includes(x));
  // tarihler: 01.12.2026, 1/12/2026, 2026-12-01
  const tarihler = [...s.matchAll(/(\d{1,2})[./](\d{1,2})[./](\d{4})|(\d{4})-(\d{2})-(\d{2})/g)].map((x) => x[3] ? `${x[3]}-${p2(+x[2])}-${p2(+x[1])}` : `${x[4]}-${x[5]}-${x[6]}`);
  if (tarihler.length >= 2) { const r = aralikYap(tarihler[0], tarihler[1]); if (r) return r; }
  if (tarihler.length === 1) { const r = aralikYap(tarihler[0], tarihler[0]); if (r) return r; }
  const son = s.match(/ son (\d{1,3}) (gun|hafta|ay)/);
  if (son) {
    const k = Math.max(1, +son[1]);
    const g = Math.min(1826, son[2] === "gun" ? k : son[2] === "hafta" ? k * 7 : k * 30); // en çok 5 yıl, aralikYap gibi
    return { key: "aralik", bas: gun(bugun, -(g - 1)), bit: bugun, etiket: `Son ${k} ${son[2] === "gun" ? "gün" : son[2]}` };
  }
  if (/ (gecen|onceki) (hafta|haftanin|haftaki)/.test(s)) return donemYap("gecenhafta", bugun);
  if (/ (gelecek|onumuzdeki|sonraki) hafta/.test(s) || has("haftaya")) return donemYap("gelecekhafta", bugun);
  if (/ (gecen|onceki) (ay|ayin|ayki)/.test(s)) return donemYap("gecenay", bugun);
  if (/ (gelecek|onumuzdeki|sonraki) (ay|ayin)/.test(s)) return donemYap("gelecekay", bugun);
  if (/ (gecen|onceki) (yil|yilin|yilki|sene|senenin|seneki)/.test(s)) return donemYap("gecenyil", bugun);
  if (/ bu (hafta|haftanin|haftaki|haftaya)/.test(s) || has("haftalik")) return donemYap("buhafta", bugun);
  if (/ bu (ay|ayin|ayki)/.test(s) || has("aylik")) return donemYap("buay", bugun);
  if (/ bu (yil|yilin|yilki|sene|senenin|seneki)/.test(s) || has("yillik")) return donemYap("buyil", bugun);
  // ay adı (+ yıl): "mart", "kasım 2025"; "tarih aralığı" anlamındaki "aralik" ay sayılmaz
  for (let i = 0; i < 12; i++) {
    const w = AYLAR[i];
    const at = tok.findIndex((t) => t === w || (t.startsWith(w) && t.length - w.length <= 3));
    if (at < 0 || (w === "aralik" && /tarih aralig|iki tarih/.test(s))) continue;
    const yil = Number(tok[at + 1]) >= 2000 && Number(tok[at + 1]) <= 2100 ? Number(tok[at + 1]) : Number(tok[at - 1]) >= 2000 && Number(tok[at - 1]) <= 2100 ? Number(tok[at - 1]) : Number(bugun.slice(0, 4));
    const b = ayBasi(yil, i + 1);
    return { key: "aralik", bas: b, bit: gun(ayBasi(yil, i + 2), -1), etiket: `${AY_AD[i]} ${yil}` };
  }
  const yil = tok.find((t) => /^20\d\d$/.test(t));
  if (yil) return { key: "aralik", bas: `${yil}-01-01`, bit: `${yil}-12-31`, etiket: `${yil} yılı` };
  if (has("dun", "dunku", "dunun", "dunki")) return donemYap("dun", bugun);
  if (has("yarin", "yarinki", "yarinin")) return donemYap("yarin", bugun);
  if (has("bugun", "bugunku", "bugunun", "bugunki", "simdi", "bugune")) return donemYap("bugun", bugun);
  return null;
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
