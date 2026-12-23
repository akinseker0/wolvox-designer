import "server-only";
// [MÜŞTERİ İSTEĞİ 2026-12-22] "Bir şey sor": yerel eşleşmenin anlayamadığı soruyu yapay zekaya sorgu seçtirir.
// Projeden bağımsızdır (taşınırken aynen kalır). Yeni paket yok, düz HTTP (fetch).
// Cevapsız kalmamak için:
//  - Yarış: anahtarı girilmiş servislerden ikisine aynı anda sorulur, ilk geçerli cevap alınır; diğeri iptal edilir.
//  - Süre: her servis için ayrı süre sınırı (varsayılan 3,5 sn); hata veren ya da süresi dolan beklenmez, hemen sıradaki başlar.
//  - Sağlık: hata veren servis 2 dakika sona alınır; hızlı cevap veren öne geçer (sunucu belleğinde tutulur).
// Yapay zekaya yalnız soru metni, sorgu listesi ve bugünün tarihi gider; firmanın hiçbir rakamı ya da kaydı gitmez.

export type Saglayici = { ad: string; anahtar: string; model: string };
type Durum = { hataSonu: number; sure: number };
const durum = new Map<string, Durum>();
const BEKLEME = 120_000;

async function istek(s: Saglayici, talimat: string, soru: string, sinyal: AbortSignal): Promise<string> {
  const json = (url: string, headers: Record<string, string>, body: unknown) =>
    fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body), signal: sinyal, cache: "no-store" })
      .then(async (r) => { if (!r.ok) throw new Error(`${s.ad} ${r.status}`); return r.json() as Promise<Record<string, unknown>>; });
  const openai = (url: string) => json(url, { authorization: `Bearer ${s.anahtar}` }, { model: s.model, max_tokens: 120, messages: [{ role: "system", content: talimat }, { role: "user", content: soru }] })
    .then((j) => String(((j.choices as { message?: { content?: string } }[] | undefined)?.[0]?.message?.content) ?? ""));
  switch (s.ad) {
    case "Gemini":
      return json(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(s.model)}:generateContent`, { "x-goog-api-key": s.anahtar },
        { systemInstruction: { parts: [{ text: talimat }] }, contents: [{ role: "user", parts: [{ text: soru }] }], generationConfig: { responseMimeType: "application/json", maxOutputTokens: 120 } })
        .then((j) => String(((j.candidates as { content?: { parts?: { text?: string }[] } }[] | undefined)?.[0]?.content?.parts ?? []).map((x) => x.text ?? "").join("")));
    case "Groq": return openai("https://api.groq.com/openai/v1/chat/completions");
    case "OpenAI": return openai("https://api.openai.com/v1/chat/completions");
    case "Claude":
      return json("https://api.anthropic.com/v1/messages", { "x-api-key": s.anahtar, "anthropic-version": "2026-10-21" },
        { model: s.model, max_tokens: 1024, system: talimat, messages: [{ role: "user", content: soru }], output_config: { effort: "low" } })
        .then((j) => String(((j.content as { type: string; text?: string }[] | undefined) ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("")));
    default: throw new Error("bilinmeyen servis");
  }
}

function sirala(list: Saglayici[]): Saglayici[] {
  const now = Date.now();
  const d = (s: Saglayici) => durum.get(s.ad) ?? { hataSonu: 0, sure: 2000 };
  return [...list].sort((a, b) => {
    const ha = d(a).hataSonu > now ? 1 : 0, hb = d(b).hataSonu > now ? 1 : 0;
    return ha - hb || d(a).sure - d(b).sure;
  });
}

/** Sorar: aynı anda en çok iki servis çalışır; biri hata verir ya da süresi dolarsa hemen sıradaki başlar.
 *  İlk geçerli cevabı (dogrula null dönmüyorsa) veren servis kazanır, diğerleri iptal edilir. Hiçbiri yetişmezse null. */
export async function yzSor<T>(list: Saglayici[], talimat: string, soru: string, dogrula: (metin: string) => T | null, o: { sure?: number; toplam?: number } = {}): Promise<{ sonuc: T; servis: string } | { sonuc: null; hatalar: string[] }> {
  const sure = o.sure ?? 3500, bitis = Date.now() + (o.toplam ?? 8000);
  const sira = sirala(list.filter((s) => s.anahtar));
  const hatalar: string[] = [];
  const kontroller: AbortController[] = [];
  return new Promise((resolve) => {
    let sonraki = 0, calisan = 0, bitti = false;
    const genel = setTimeout(() => bitir(null), Math.max(0, bitis - Date.now()));
    function bitir(v: { sonuc: T; servis: string } | null) {
      if (bitti) return;
      bitti = true; clearTimeout(genel);
      kontroller.forEach((c) => c.abort());
      resolve(v ?? { sonuc: null, hatalar });
    }
    function baslat() {
      while (!bitti && calisan < 2 && sonraki < sira.length && Date.now() < bitis - 300) {
        const s = sira[sonraki++];
        const k = new AbortController(); kontroller.push(k);
        const t0 = Date.now(), kalan = Math.min(sure, bitis - Date.now());
        const zaman = setTimeout(() => k.abort(), kalan);
        calisan++;
        istek(s, talimat, soru, k.signal)
          .then((metin) => {
            const v = dogrula(metin);
            if (v == null) throw new Error(`${s.ad}: okunamayan cevap`);
            if (bitti) return;
            durum.set(s.ad, { hataSonu: 0, sure: Date.now() - t0 });
            bitir({ sonuc: v, servis: s.ad });
          })
          .catch((e: unknown) => {
            if (bitti) return; // kazanan çıkınca iptal edilen servis hata sayılmaz
            durum.set(s.ad, { hataSonu: Date.now() + BEKLEME, sure: kalan });
            hatalar.push(k.signal.aborted ? `${s.ad}: süre doldu` : e instanceof Error ? e.message.slice(0, 120) : `${s.ad}: hata`);
          })
          .finally(() => {
            clearTimeout(zaman); calisan--;
            if (bitti) return;
            baslat();
            if (!calisan) bitir(null);
          });
      }
      if (!bitti && !calisan) bitir(null);
    }
    baslat();
  });
}
