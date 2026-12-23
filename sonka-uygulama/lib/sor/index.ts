import "server-only";
// [MÜŞTERİ İSTEĞİ 2026-12-22] "Bir şey sor": soruyu cevaplar.
// Sıra: 1) yerel eşleşme (yapay zekasız, anında)  2) eşleşmezse yapay zeka yalnız sorgu ve tarih seçer
//       3) o da olmazsa "bunu mu demek istediniz?" ile en yakın hazır sorular. Rakamı her zaman program hesaplar.
// Herkes yalnız yetkisi olan sorguları görür; her soru AiQuestion tablosuna kaydedilir (eksik sorguları bulmak için).
import { db } from "@/lib/db";
import { can, type CurrentUser } from "@/lib/auth";
import { isoDate } from "@/lib/format";
import { allow } from "@/lib/rateLimit";
import { integration } from "@/lib/integrationCfg";
import { KATALOG } from "./katalog";
import { donemBul, donemYap, eslestir, yzCevapOku, yzTalimat, type Donem, type SorguTanim } from "./cekirdek";
import { periyot, sorguCalistir, type Cevap } from "./sorgular";
import { yzSor, type Saglayici } from "./yapay-zeka";

export type SorSonuc =
  | ({ ok: true; baslik: string; donem: string | null } & Cevap)
  | { ok: false; mesaj: string; oneriler: { id: string; baslik: string }[] };

export const izinliKatalog = (u: CurrentUser) => KATALOG.filter((q) => can(u, ...q.yetki));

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

function yakinlar(soru: string, izinli: SorguTanim[]) {
  const e = eslestir(soru, izinli).slice(0, 3).map((x) => izinli.find((q) => q.id === x.id)!);
  // hiç benzeyen yoksa en sık sorulacak ilk üç hazır soru
  return (e.length ? e : izinli.slice(0, 3)).map((q) => ({ id: q.id, baslik: q.baslik }));
}

export async function sor(u: CurrentUser, soruHam: string, secilen?: string | null): Promise<SorSonuc> {
  const soru = soruHam.replace(/\s+/g, " ").trim().slice(0, 300);
  const izinli = izinliKatalog(u);
  if (!soru && !secilen) return { ok: false, mesaj: "Bir soru yazın.", oneriler: yakinlar("", izinli) };
  if (!izinli.length) return { ok: false, mesaj: "Soru sorabileceğiniz bir bilgi için yetkiniz yok.", oneriler: [] };
  if (!(await allow(`sor:${u.id}`, 40, 60_000))) return { ok: false, mesaj: "Çok hızlı soruldu, biraz sonra tekrar deneyin.", oneriler: [] };
  const t0 = Date.now();
  const bugun = isoDate(new Date());
  let donem: Donem | null = donemBul(soru, bugun);
  let id: string | null = null, kaynak = "yerel", hata: string | null = null;

  if (secilen && izinli.some((q) => q.id === secilen)) id = secilen;
  else {
    const en = eslestir(soru, KATALOG).find((x) => x.tam);
    if (en && !izinli.some((q) => q.id === en.id)) {
      await kaydet(u, soru, "Yetki yok", en.id, "yetki", t0, null);
      return { ok: false, mesaj: "Bu bilgiyi görme yetkiniz yok.", oneriler: [] };
    }
    id = en?.id ?? null;
  }

  if (!id && !soru) return { ok: false, mesaj: "Bir soru yazın.", oneriler: yakinlar("", izinli) };
  if (!id) {
    const { list, sure } = await saglayicilar();
    if (list.length) {
      const r = await yzSor(list, yzTalimat(izinli, bugun), soru, (m) => yzCevapOku(m, izinli), { sure, toplam: Math.min(9000, sure * 2 + 1500) });
      if (r.sonuc) { id = r.sonuc.id; kaynak = r.servis; if (!donem) donem = r.sonuc.donem; }
      else { kaynak = "yok"; hata = r.hatalar.join("; ").slice(0, 500) || null; }
    } else kaynak = "yok";
  }

  const q = id ? izinli.find((x) => x.id === id) : undefined;
  if (!q) {
    const oneriler = yakinlar(soru, izinli);
    await kaydet(u, soru, null, null, kaynak, t0, hata);
    return { ok: false, mesaj: "Bunu anlayamadım. Bunu mu demek istediniz?", oneriler };
  }
  if (q.donem === "yok") donem = null;
  else if (!donem && q.donem === "akis") donem = donemYap(q.varsayilan ?? "bugun", bugun);
  try {
    const c = await sorguCalistir(q.id, { u, d: donem, p: donem ? periyot(donem) : null });
    await kaydet(u, soru || q.baslik, c.metin, q.id, kaynak, t0, null);
    return { ok: true, baslik: q.baslik, donem: donem?.etiket ?? null, ...c };
  } catch (e) {
    await kaydet(u, soru || q.baslik, null, q.id, kaynak, t0, e instanceof Error ? e.message.slice(0, 500) : "hata");
    return { ok: false, mesaj: "Bu soruyu şu an hesaplayamadım, birazdan tekrar deneyin.", oneriler: [] };
  }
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
