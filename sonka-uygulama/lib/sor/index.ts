import "server-only";
// [MÜŞTERİ İSTEĞİ 2026-12-22, 2026-12-29] "Bir şey sor": soruyu cevaplar. Yapay zeka gerekmez.
// Sıra: 1) genel konu (katalog.ts > KATALOG) ya da nasıl yapılır (nasil/, adımlar kılavuzdan)
//       2) isimle sorulan konu (katalog.ts > ISIMLI): sorudaki isim veritabanında aranır (varlik.ts), birden çoksa seçtirilir
//       3) yapay zeka ayarlıysa yalnız konu ve tarih seçer  4) "bunu mu demek istediniz?"
// Soruda açıklanamayan sözcük kaldıysa cevap verilmez. Rakamı her zaman program hesaplar.
// Yetki, isim aranmadan önce bakılır; göremeyeceği kayıt "bulunamadı" ile aynı cevabı alır. Her soru AiQuestion tablosuna yazılır.
import { db } from "@/lib/db";
import { can, type CurrentUser } from "@/lib/auth";
import { isoDate, showPhone } from "@/lib/format";
import { guideSteps } from "@/lib/kilavuz";
import { allow } from "@/lib/rateLimit";
import { integration } from "@/lib/integrationCfg";
import { ISIMLI, KATALOG } from "./katalog";
import { NASIL } from "./nasil";
import { atilir, AYLAR, donemCoz, donemYap, donemYon, incele, isaretle, nasilNiyeti, sozlukYap, parcala, SINIRLAYAN, yakinKonular, yazi, yzCevapOku, yzTalimat, type Donem, type Inceleme, type NasilTanim, type OneriKonu, type SorguTanim, type Sozcuk } from "./cekirdek";
import { adUyar, HITAP, type AdSonuc } from "./isim";
import { COKLU_HESAP, ISIMLI_HESAP } from "./isimli";
import { periyot, sorguCalistir, type Cevap } from "./sorgular";
import { TUR_AD, varlikAra, varlikOku, type Varlik, type VarlikTur } from "./varlik";
import { yzSor, type Saglayici } from "./yapay-zeka";

export type Oneri = { id: string; baslik: string };
export type SorSonuc =
  | ({ ok: true; baslik: string; donem: string | null; /** Sorudaki kayıt ("cari:id"): sonraki soruda isim yazılmazsa o kullanılır */ varlik?: string } & Cevap)
  | { ok: false; mesaj: string; oneriler: Oneri[] };

const izinli = (u: CurrentUser, q: { yetki: string[]; yetkiHepsi?: string[] }) => (!q.yetki.length || can(u, ...q.yetki)) && (q.yetkiHepsi ?? []).every((y) => can(u, y));
export const izinliKatalog = (u: CurrentUser) => KATALOG.filter((q) => izinli(u, q));
/** İlk açılışta gösterilen örnekler; boşsa baloncuk görünmez */
export function sorOrnekleri(u: CurrentUser): { id: string; metin: string }[] {
  const g = izinliKatalog(u), n = NASIL.filter((q) => q.yetki.length && izinli(u, q));
  return [...g.slice(0, 3).map((q) => ({ id: q.id, metin: q.ornekler[0] })), ...n.slice(0, g.length >= 3 ? 1 : 3).map((q) => ({ id: q.id, metin: q.ornekler[0] }))];
}
/** Yazarken öneri listesi: pencere ilk açılınca bir kez istenir, kişinin yetkili olduğu konular */
export function oneriKonulari(u: CurrentUser): OneriKonu[] {
  return [...KATALOG, ...NASIL].filter((q) => izinli(u, q)).map((q) => ({ id: q.id, baslik: q.baslik, ornek: q.ornekler[0], ara: yazi(`${q.baslik} ${q.ornekler.slice(0, 3).join(" ")}`) }));
}

export async function saglayicilar(kapaliDa = false): Promise<{ list: Saglayici[]; sure: number }> {
  const s = await integration("YAPAY_ZEKA");
  if (!s || (!s.enabled && !kapaliDa)) return { list: [], sure: 3500 };
  const c = s.cfg as Record<string, string | undefined>;
  const m = (k: string, def: string) => (c[k] || "").trim() || def;
  const list: Saglayici[] = [
    { ad: "Gemini", anahtar: c.geminiKey ?? "", model: m("geminiModel", "gemini-2.5-flash") },
    { ad: "Groq", anahtar: c.groqKey ?? "", model: m("groqModel", "llama-3.1-8b-instant") },
    { ad: "OpenAI", anahtar: c.openaiKey ?? "", model: m("openaiModel", "gpt-4o-mini") },
    { ad: "Claude", anahtar: c.claudeKey ?? "", model: m("claudeModel", "claude-haiku-5-5") },
  ].filter((x) => x.anahtar);
  const sure = Math.min(8000, Math.max(1500, Number(c.timeoutMs) || 3500));
  return { list, sure };
}

const SOZLUK = sozlukYap([...KATALOG, ...ISIMLI, ...NASIL]);
const YETKI_YOK = "Bu bilgiyi görme yetkiniz yok.";
const adUyarMi = (ad: string, l: Sozcuk[]) => yazi(ad).split(" ").some((w) => l.some((s) => adUyar(s, w) >= 2));
const kart = (q: SorguTanim) => !q.gruplar.length;
const EN_COK_SECENEK = 6;
/** "… bulamadım" cevabında önce bu türler söylenir */
const YOK_ONCE = new Set<VarlikTur>(["cari", "urun", "personel"]);
type Eslesme<T> = { q: T; r: Inceleme };
const bul = <T extends SorguTanim | NasilTanim>(tok: Sozcuk[], l: T[], maske: Set<number>, nasil: boolean): Eslesme<T>[] =>
  l.map((q) => ({ q, r: incele(tok, q, maske, nasil) })).filter((x): x is Eslesme<T> => !!x.r?.tam).sort((a, b) => b.r.ozgul - a.r.ozgul);
const esit = <T,>(l: Eslesme<T>[]) => l.filter((x) => l[0].r.ozgul - x.r.ozgul < 0.01);

/** cozulmedi: soru anlaşılamadı (yetki ya da "hangisi" cevabı değil) */
type Sonuc = { r: SorSonuc; id: string | null; kaynak: string; hata: string | null; cozulmedi?: boolean };

export async function sor(u: CurrentUser, soruHam: string, secilen?: string | null, onceki?: string | null): Promise<SorSonuc> {
  const soru = soruHam.replace(/\s+/g, " ").trim().slice(0, 300);
  if (!soru && !secilen) return { ok: false, mesaj: "Bir soru yazın.", oneriler: [] };
  if (!(await allow(`sor:${u.id}`, 40, 60_000))) return { ok: false, mesaj: "Çok hızlı soruldu, biraz sonra tekrar deneyin.", oneriler: [] };
  const t0 = Date.now(), tok = isaretle(parcala(soru), SOZLUK);
  let s = await coz(u, soru, tok, secilen, onceki);
  if (s.cozulmedi) {
    const y = await sadelestir(u, soru, tok, onceki);
    if (y) s = y;
    else if ((await saglayicilar()).list.length) s = await coz(u, soru, tok, secilen, onceki, true);
  }
  await kaydet(u, soru || (s.r.ok ? s.r.baslik : secilen ?? ""), s.r.ok ? s.r.metin : s.id ? s.r.mesaj : null, s.id, s.kaynak, t0, s.hata);
  return s.r;
}

/** Uzun, sohbet diliyle yazılan soru: soruyu değiştirmeyen sözcükler atılıp, olmazsa cümle parçalarıyla bir kez daha denenir.
 *  Parça yalnız tek bir konuya çıkıyorsa ve öteki parçalar onu sınırlamıyorsa cevaplanır. */
async function sadelestir(u: CurrentUser, soru: string, tok: Sozcuk[], onceki?: string | null): Promise<Sonuc | null> {
  // iş soruluyorsa ("... nereden açıyorum") yalnız kılavuz cevabı; yalnız isimden çıkan kart cevabı parçadan verilmez
  const niyet = nasilNiyeti(tok), isMi = (s: Sonuc) => !!s.id && NASIL.some((q) => q.id === s.id);
  const olur = (s: Sonuc) => !s.cozulmedi && (s.r.ok || s.r.oneriler.length > 0 || s.kaynak === "yetki") && (!niyet || isMi(s)) && !s.id?.endsWith("_kart");
  const dene = async (t: Sozcuk[]) => {
    if (!t.length) return null;
    const s = await coz(u, soru, t, null, onceki);
    if (olur(s)) return s;
    const k = t.filter((x) => !atilir(x));
    const y = k.length && k.length < t.length ? await coz(u, soru, k, null, onceki) : null;
    return y && olur(y) ? y : null;
  };
  const k = tok.filter((x) => !atilir(x));
  if (k.length && k.length < tok.length) { const s = await coz(u, soru, k, null, onceki); if (olur(s)) return s; }
  const parcalar = soru.split(/[,.;?!]+(?=\s|$)|\s+(?:ama|çünkü|cunku|fakat)\s+/i).map((p) => isaretle(parcala(p ?? ""), SOZLUK)).filter((p) => p.length);
  if (parcalar.length < 2 || parcalar.length > 4 || tok.some((x) => SINIRLAYAN.test(x.t))) return null;
  const cev = (await Promise.all(parcalar.map(async (p, i) => ({ i, s: p.length >= 2 ? await dene(p) : null })))).filter((x): x is { i: number; s: Sonuc } => !!x.s);
  if (cev.length !== 1) return null;
  // başka parçada dönem varsa cevap yanlış döneme ait olabilir
  const bugun = isoDate(new Date());
  return parcalar.some((p, i) => i !== cev[0].i && donemCoz(p, bugun).donem) && cev[0].s.r.ok && cev[0].s.r.donem ? null : cev[0].s;
}

async function coz(u: CurrentUser, soru: string, tok: Sozcuk[], secilen?: string | null, onceki?: string | null, yzAcik = false): Promise<Sonuc> {
  const bugun = isoDate(new Date());
  // "Kasım Yılmaz bu ay ödeme yaptı mı": ayrıca bir dönem söylenmişse yalın ay adı isimdir
  const ayIsim = tok.findIndex((s, i) => AYLAR.includes(s.t) && !!tok[i + 1] && !tok[i + 1].bilinen && !/^ay/.test(tok[i + 1].t));
  const isimli = ayIsim < 0 ? null : donemCoz(tok.map((s, i) => (i === ayIsim ? { ...s, t: "_", kok: null, ham: "_" } : s)), bugun);
  const { donem, maske } = isimli?.donem && isimli.donem.key !== "aralik" ? isimli : donemCoz(tok, bugun);
  const son = (r: SorSonuc, id: string | null, kaynak: string, hata: string | null = null, cozulmedi = false): Sonuc => ({ r, id, kaynak, hata, cozulmedi });
  const yetkiYok = (id: string) => son({ ok: false, mesaj: YETKI_YOK, oneriler: [] }, id, "yetki");

  /** Konuyu hesaplar. r: soruyla eşleşmesi (dönem sözcüğü konunun kendi sözcüğüyse dönem sayılmaz) */
  const cevapla = async (q: SorguTanim, kayit: Varlik | null, r: Inceleme | null, kaynak = "yerel", d: Donem | null = donem, depo?: Varlik): Promise<Sonuc> => {
    if (d && q.ileri !== "iki") d = donemYon(d, bugun, !!q.ileri);
    if (r && maske.size && [...maske].every((i) => r.konuDonem.includes(i))) d = null;
    if (q.donem === "yok") {
      if (d && d.key !== "bugun" && r && !secilen) {
        const id = kayit ? `${q.id}:${kayit.tur}:${kayit.id}` : q.id;
        return son({ ok: false, mesaj: `${kayit ? `${kayit.ad}, ` : ""}${q.baslik}: geçmiş ya da ileri bir tarih için söyleyemem, yalnız şu anki durumu söyleyebilirim.`, oneriler: [{ id, baslik: "Şu anki durumu göster" }] }, q.id, kaynak);
      }
      d = null;
    } else if (!d && q.donem === "akis") d = donemYap(q.varsayilan ?? "bugun", bugun);
    try {
      const ctx = { u, d, p: d ? periyot(d) : null };
      const c = kayit ? await ISIMLI_HESAP[q.id](kayit, { ...ctx, depo }) : await sorguCalistir(q.id, ctx);
      return son({ ok: true, baslik: q.baslik, donem: d?.etiket ?? null, ...(kayit ? { varlik: `${kayit.tur}:${kayit.id}` } : {}), ...c }, q.id, kaynak);
    } catch (e) {
      return son({ ok: false, mesaj: "Bu soruyu şu an hesaplayamadım, birazdan tekrar deneyin.", oneriler: [] }, q.id, kaynak, e instanceof Error ? e.message.slice(0, 500) : "hata");
    }
  };
  const nasilCevap = async (q: NasilTanim): Promise<Sonuc> => {
    const g = guideSteps(q.konu, (p) => can(u, ...p));
    if (!g) return yetkiYok(q.id);
    const [slug, bolum] = q.konu.split("#");
    return son({ ok: true, baslik: "Nasıl yapılır", donem: null, metin: g.title, adimlar: g.steps, link: q.link, linkAd: q.linkAd, link2: `/ayarlar/kilavuz/${slug}#${bolum}`, link2Ad: "Kılavuzda aç" }, q.id, "yerel");
  };
  const adSor = (q: SorguTanim) => son({ ok: false, mesaj: `Hangi ${TUR_AD[q.isim as VarlikTur]}? Adını da yazın, örneğin “${q.ornekler[0]}”.`, oneriler: [] }, null, "yerel");

  // ---- Düğmeyle seçilen konu ("cari_borc:cari:<id>" ya da yalnız konu) ----
  if (secilen) {
    const [id, tur, ...k] = secilen.split(":");
    const q = KATALOG.find((x) => x.id === id) ?? ISIMLI.find((x) => x.id === id), y = q ? null : NASIL.find((x) => x.id === id);
    if (y) return izinli(u, y) ? nasilCevap(y) : yetkiYok(id);
    if (!q) return son({ ok: false, mesaj: "Bir soru yazın.", oneriler: [] }, null, "yerel");
    if (!izinli(u, q)) return yetkiYok(id);
    if (!q.isim) return cevapla(q, null, null);
    if (!tur) return adSor(q);
    const v = q.isim === tur ? await varlikOku(u, tur as VarlikTur, k.join(":")) : null;
    return v ? cevapla(q, v, incele(tok, q, maske)) : son({ ok: false, mesaj: "Bu kayıt bulunamadı.", oneriler: [] }, id, "yerel");
  }

  // ---- 1) Genel konu / nasıl yapılır: soruda açıklanamayan sözcük yok ----
  const niyet = nasilNiyeti(tok);
  const isSor = niyet && tok.some((t) => t.t === "nasil");
  const genel = isSor ? [] : bul(tok, KATALOG, maske, false).filter((x) => !x.r.kalan.length);
  // "nereye gidiyor" işin yapılışını değil kişiyi sorar
  const isNiyet = nasilNiyeti(tok.filter((t) => !/^ner/.test(t.t)));
  const veri = maske.size > 0 || tok.some((t) => /^(kac|kadar|liste|listele|toplam|tutar)$/.test(t.t));
  // "silinen faturalar" bir listeyi sorar, işin yapılışını değil
  const liste = !niyet && tok.length > 1 && /l[ae]r[iu]?$/.test(tok[tok.length - 1].t) && tok.some((t) => /.{2,}(?:[ae]n|m[iu]s|d[iu]g[iu]m[iu]z|m[ae]y[ae]n)$/.test(t.t));
  const isler = niyet || (!veri && !liste) ? bul(tok, NASIL, maske, true).filter((x) => !x.r.kalan.length) : [];
  const isimsiz = bul(tok, ISIMLI, maske, false).filter((x) => !x.r.kalan.length && !kart(x.q));
  // "peki telefonu", "borcu ne kadar": önceki sorudaki kayıt
  if (onceki && isimsiz.length && !(niyet && isler.length) && tok.length <= 6 && (!genel.length || (isimsiz[0].r.ozgul >= genel[0].r.ozgul && tok.some((t) => /(?:[aeiou]|s[iu]|l[ae]ri)$/.test(t.t) && t.t.length > 3 && /[iu]$/.test(t.t))))) {
    const [tur, ...k] = onceki.split(":"), e = esit(isimsiz.filter((x) => x.q.isim === tur));
    if (e.length) {
      const x = e.find((y) => izinli(u, y.q));
      if (!x) return yetkiYok(e[0].q.id);
      const v = await varlikOku(u, tur as VarlikTur, k.join(":"));
      if (v) return cevapla(x.q, v, x.r);
    }
  }
  const sec = <T extends SorguTanim | NasilTanim>(l: Eslesme<T>[]): { q?: Eslesme<T>; cok?: Eslesme<T>[]; yok?: string } => {
    const e = esit(l);
    let i = e.filter((x) => izinli(u, x.q));
    // aynı sözcükleri açıklayan başka bir iş varsa o ("işi nasıl kapatırım": teknisyende işi bitirme)
    if (!i.length && niyet) i = l.filter((x) => izinli(u, x.q)).slice(0, 1);
    return !i.length ? { yok: e[0].q.id } : i.length > 1 ? { cok: i } : { q: i[0] };
  };
  const hangisi = (l: { q: { id: string; baslik: string } }[]) => son({ ok: false, mesaj: "Hangisini soruyorsunuz?", oneriler: l.slice(0, 4).map((x) => ({ id: x.q.id, baslik: x.q.baslik })) }, null, "yerel");
  if (isler.length && (niyet || !genel.length)) {
    const s = sec(isler);
    if (s.q) return nasilCevap(s.q.q);
    return s.cok ? hangisi(s.cok) : yetkiYok(s.yok!);
  }
  if (genel.length) {
    const s = sec(genel);
    if (s.q) return cevapla(s.q.q, null, s.q.r);
    return s.cok ? hangisi(s.cok) : yetkiYok(s.yok!);
  }

  // ---- 2) İsimle sorulan konu: kalan sözcükler kayıtlarda aranır ----
  // "... nasıl ..." bir işi soruyorsa isim aranmaz
  const adli = isSor ? [] : bul(tok, ISIMLI, maske, false).filter((x) => x.r.kalan.length > 0 && x.r.kalan.length <= 6);
  const dSoz = [...maske].map((i) => tok[i]);
  const secenek = (q: SorguTanim, v: Varlik): Oneri => ({ id: `${q.id}:${v.tur}:${v.id}`, baslik: v.alt ? `${v.ad} · ${v.tur === "cari" ? showPhone(v.alt) : v.alt}` : v.ad });
  let yokMesaj: string | null = null, yokTur: VarlikTur | null = null, yarim: { x: Eslesme<SorguTanim>; a: AdSonuc<Varlik> }[] = [], ilkGrup = true;
  for (let i = 0; i < adli.length;) {
    const g = adli.slice(i).filter((x) => adli[i].r.ozgul - x.r.ozgul < 0.01);
    i += g.length;
    const iz = g.filter((x) => izinli(u, x.q));
    // isim olabilecek bir sözcük yoksa bu konu sorulmuyordur ("aldığı filtreyi geri getirdi")
    const adVar = g[0].r.kalan.some((k) => !tok[k].bilinen && !atilir(tok[k]) && tok[k].t.length > 1) || dSoz.length > 0 || g[0].q.isim === "urun" || g[0].r.kalan.length === 1;
    if (!iz.length) { if (ilkGrup && adVar && !kart(g[0].q) && !isNiyet && g[0].r.kalan.length <= 5) return yetkiYok(g[0].q.id); continue; }
    ilkGrup = false;
    let bulunan: { x: Eslesme<SorguTanim>; a: AdSonuc<Varlik> }[] = [], depo: Varlik | undefined, aranan = "";
    for (const x of iz) {
      const tur = x.q.isim as VarlikTur;
      // yalnız ay adı kaldıysa isim değildir ("bu ay kasım satışı")
      if (donem && x.r.kalan.every((k) => AYLAR.includes(tok[k].kok ?? tok[k].t))) continue;
      let kalan = x.r.kalan.map((k) => tok[k]);
      // "Kasım Yılmaz'ın telefonu": soyadının önündeki yalın ay adı isimdir; o ad yoksa yalnız soyadı tutan başka biri gösterilmez
      const adAy = [...maske].filter((i) => AYLAR.includes(tok[i].t) && x.r.kalan.includes(i + 1) && tok[i + 1].t !== "ayi").map((i) => tok[i]);
      if (adAy.length && x.q.isim !== "urun") kalan = [...adAy, ...kalan];
      // "Kasım beyin borcu": hitaptan başka sözcük kalmadıysa ay adı isimdir
      if (dSoz.length && kalan.every((k) => HITAP.has(k.t))) kalan = [...dSoz, ...kalan];
      const yan = [...dSoz, ...x.r.yan.map((k) => tok[k])].filter((k) => !kalan.includes(k));
      let r = await varlikAra(u, tur, kalan, yan);
      // "membran merkez depoda kaç tane": depo adı ürün adından ayrılır (cevapta depolar zaten satır satır)
      if (!r.tam.length && x.q.id === "urun_stok" && kalan.length > 1) {
        const dep = await Promise.all(kalan.map((k) => varlikAra(u, "depo", [k], []))), kes = dep.map((x2) => x2.tam.filter((a) => a.kesin).map((a) => a.kayit));
        const k2 = kalan.filter((_, j) => !kes[j].length);
        if (k2.length && k2.length < kalan.length) {
          r = await varlikAra(u, tur, k2, yan);
          const ortak = kes.filter((l) => l.length).reduce((a, b) => a.filter((v) => b.some((w) => w.id === v.id)));
          if (r.tam.length) { kalan = k2; if (ortak.length === 1) depo = ortak[0]; }
        }
      }
      // "Akuamax'a ne kadar takmışız": ürün yalnız markasından bulunduysa ve o adda cari de varsa hangisi olduğu sorulur
      if (tur === "urun" && r.tam.length && r.tam.every((a) => a.disAd)) {
        const c = (await varlikAra(u, "cari", kalan, [])).tam.filter((a) => a.kesin).slice(0, 2), cq = ISIMLI.filter((q) => ["cari_borc", "cari_kart"].includes(q.id) && izinli(u, q));
        if (c.length && cq.length) return son({ ok: false, mesaj: "Hangisini soruyorsunuz?", oneriler: [...c.flatMap((a) => cq.map((q) => ({ id: `${q.id}:cari:${a.kayit.id}`, baslik: `${a.kayit.ad}: ${q.baslik}` }))), ...r.tam.slice(0, 2).map((a) => ({ ...secenek(x.q, a.kayit), baslik: `${a.kayit.ad}: ${x.q.baslik}` }))].slice(0, EN_COK_SECENEK) }, null, "isim");
      }
      aranan ||= kalan.map((k) => k.ham).join(" ");
      bulunan.push(...r.tam.filter((a) => a.kesin || !kart(x.q)).map((a) => ({ x, a })));
      if (!kart(x.q) || x.r.yan.length) {
        yarim.push(...r.kismi.map((a) => ({ x, a })));
        if (!yokTur || (!YOK_ONCE.has(yokTur) && YOK_ONCE.has(tur))) { yokTur = tur; yokMesaj = `“${kalan.map((k) => k.ham).join(" ")}” adında ${TUR_AD[tur]} bulamadım.`; }
      }
    }
    if (!bulunan.length) continue;
    if (bulunan.some((b) => b.a.kesin)) bulunan = bulunan.filter((b) => b.a.kesin);
    const enYan = Math.max(...bulunan.map((b) => b.a.yan));
    if (enYan) bulunan = bulunan.filter((b) => b.a.yan === enYan);
    // isimde geçen ay adı dönem değildir ("Kasım Yılmaz'ın borcu")
    const d = dSoz.length && bulunan.some((b) => adUyarMi(b.a.kayit.ad, dSoz)) ? null : donem;
    const { x, a } = bulunan[0];
    if (bulunan.length === 1) {
      if (a.kesin || (x.q.isim !== "cari" && x.q.isim !== "personel")) return cevapla(x.q, a.kayit, x.r, "yerel", d, depo);
      return son({ ok: false, mesaj: `“${aranan}” diye bir ad bulamadım. Bunu mu demek istediniz?`, oneriler: [secenek(x.q, a.kayit)] }, null, "isim");
    }
    if (x.q.coklu && bulunan.every((b) => b.x === x) && COKLU_HESAP[x.q.id] && !(x.q.donem === "yok" && d && d.key !== "bugun")) {
      const l = bulunan.slice(0, 10).map((b) => b.a.kayit);
      try {
        const dd = x.q.donem === "akis" ? d ?? donemYap(x.q.varsayilan ?? "bugun", bugun) : null;
        const s = await COKLU_HESAP[x.q.id](l, { u, d: dd, p: dd ? periyot(dd) : null, depo });
        return son({ ok: true, baslik: x.q.baslik, donem: dd?.etiket ?? depo?.ad ?? null, metin: `“${aranan}” geçen ${bulunan.length} ürün var`, satirlar: bulunan.length > l.length ? [...s, ["…", `ve ${bulunan.length - l.length} ürün daha`]] : s, ...(can(u, "stock.viewAll", "stock.ownVan", "stock.manage") ? { link: depo ? `/stok?depo=${depo.id}` : "/stok", linkAd: "Stok durumu" } : {}) }, x.q.id, "yerel");
      } catch { return son({ ok: false, mesaj: "Bu soruyu şu an hesaplayamadım, birazdan tekrar deneyin.", oneriler: [] }, x.q.id, "yerel", "coklu"); }
    }
    // aynı kayıt birkaç konuda ("kaça alıyoruz kaça satıyoruz"): konunun adı yazılır
    if (new Set(bulunan.map((b) => b.a.kayit.id)).size < bulunan.length) return son({ ok: false, mesaj: "Hangisini soruyorsunuz?", oneriler: bulunan.slice(0, EN_COK_SECENEK).map((b) => ({ ...secenek(b.x.q, b.a.kayit), baslik: `${b.a.kayit.ad}: ${b.x.q.baslik}` })) }, null, "isim");
    const cokTur = new Set(bulunan.map((b) => b.x.q.isim)).size > 1;
    return son({ ok: false, mesaj: bulunan.length > EN_COK_SECENEK ? `${bulunan.length} kayıt uyuyor. Hangisi? Listede yoksa adını biraz daha yazın.` : "Hangisi?", oneriler: bulunan.slice(0, EN_COK_SECENEK).map((b) => { const o = secenek(b.x.q, b.a.kayit); return cokTur ? { ...o, baslik: `${o.baslik} (${TUR_AD[b.x.q.isim as VarlikTur]})` } : o; }) }, null, "isim");
  }
  // İsimli konu soruldu ama isim yok
  if (isimsiz.length && !niyet && !adli.some((x) => !kart(x.q))) {
    const x = esit(isimsiz).find((y) => izinli(u, y.q));
    return x ? adSor(x.q) : yetkiYok(isimsiz[0].q.id);
  }

  // ---- 3) Yapay zeka (yalnız ayarlıysa) ----
  let hata: string | null = null;
  const { list, sure } = yzAcik ? await saglayicilar() : { list: [], sure: 0 };
  const gen = izinliKatalog(u);
  if (list.length && gen.length) {
    const r = await yzSor(list, yzTalimat(gen, bugun), soru, (m) => yzCevapOku(m, gen), { sure, toplam: Math.min(9000, sure * 2 + 1500) });
    const q = r.sonuc?.id ? gen.find((x) => x.id === r.sonuc!.id) : undefined;
    if (q && r.sonuc) return cevapla(q, null, null, r.servis, donem ?? r.sonuc.donem);
    if (!r.sonuc) hata = r.hatalar.join("; ").slice(0, 500) || null;
  }

  // ---- 4) Anlaşılamadı: en yakın sorular (sorunun çoğunu açıklayanlar) ----
  const is_ = new Set<unknown>(NASIL);
  const yak = (l: (SorguTanim | NasilTanim)[]) => yakinKonular<SorguTanim | NasilTanim>(tok, l.filter((q) => izinli(u, q)), maske, (q) => is_.has(q)).slice(0, 3).map((q) => ({ id: q.id, baslik: q.baslik }));
  // işin nasıl yapılacağı sorulduysa önce kılavuz, değilse önce sayılar
  const yakin = (niyet ? [NASIL, KATALOG] : [KATALOG, NASIL]).map(yak).find((l) => l.length) ?? [];
  if (yarim.length) {
    const enTutan = Math.max(...yarim.map((x) => x.a.tutan));
    const l = new Map(yarim.filter((x) => x.a.tutan === enTutan).map((x) => [`${x.x.q.id}${x.a.kayit.id}`, x]));
    const cok = new Set([...l.values()].map((x) => x.x.q.id)).size > 1;
    const sec = [...l.values()].slice(0, 4).map((x) => (cok ? { ...secenek(x.x.q, x.a.kayit), baslik: `${x.a.kayit.ad}: ${x.x.q.baslik}` } : secenek(x.x.q, x.a.kayit)));
    return son({ ok: false, mesaj: `Tam anlayamadım. Bunlardan biri mi?`, oneriler: niyet ? [...yakin.slice(0, 2), ...sec.slice(0, 2)] : sec }, null, "isim", null, true);
  }
  const mesaj = yokMesaj ?? "Bunu anlayamadım.";
  if (yakin.length) return son({ ok: false, mesaj: `${mesaj} ${yokMesaj ? "Bunlardan biri mi?" : "Bunu mu demek istediniz?"}`, oneriler: yokMesaj ? yakin.slice(0, 2) : yakin }, null, "yok", hata, true);
  return son({ ok: false, mesaj: yokMesaj ?? "Bunu anlayamadım. Şunları sorabilirsiniz:", oneriler: yokMesaj ? [] : sorOrnekleri(u).map((o) => ({ id: o.id, baslik: o.metin })) }, null, "yok", hata, true);
}

async function kaydet(u: CurrentUser, question: string, answer: string | null, queryKey: string | null, source: string, t0: number, error: string | null) {
  await db.aiQuestion.create({ data: { userId: u.id, question: question.slice(0, 300), answer, queryKey, source, ms: Date.now() - t0, error } }).catch(() => undefined);
}

/** Ayarlar > Entegrasyonlar > Yapay zeka: her servisi tek tek dener (örnek soru, firmanın verisi gitmez) */
export async function yzDene(u: CurrentUser): Promise<string> {
  const { list, sure } = await saglayicilar(true);
  if (!list.length) return "Hiçbir servisin anahtarı girilmemiş.";
  const izinli = KATALOG;
  const out = await Promise.all(list.map(async (s) => {
    const t0 = Date.now();
    const r = await yzSor([s], yzTalimat(izinli, isoDate(new Date())), "dün kasaya ne kadar para girdi", (m) => yzCevapOku(m, izinli), { sure: Math.max(sure, 6000), toplam: 7000 });
    return r.sonuc ? `${s.ad}: çalışıyor (${Date.now() - t0} ms${r.sonuc.id ? `, "${izinli.find((q) => q.id === r.sonuc.id)?.baslik}" seçti` : ""})` : `${s.ad}: cevap alınamadı (${r.hatalar.join("; ") || "bilinmiyor"})`;
  }));
  void u;
  return out.join(" · ");
}
