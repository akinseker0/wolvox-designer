// SMS sağlayıcı sürücüleri. Her biri sağlayıcının herkese açık API belgesine göre yazıldı; gerçek hesapla denenmedi.
//  NetGSM: REST v2  POST https://api.netgsm.com.tr/sms/rest/v2/send (Basic auth) → { code: "00", jobid }
//  Verimor: POST https://sms.verimor.com.tr/v2/send.json → 200 + kampanya no (düz metin); hata 4xx + kod (düz metin)
//  İleti Merkezi: POST https://api.iletimerkezi.com/v1/send-sms/json (key + hash) → response.status.code 200, order.id
//  Posta Güvercini, Öztekcell: belgelerine buradan erişilemedi; gönderim adresi şablonu ayarlardan girilir.
import "server-only";
import { base, NetError, send } from "@/lib/net";

export type SmsCfg = Record<string, unknown>;
export type SmsOut = { ok: true; ref?: string } | { ok: false; error: string };

const s = (v: unknown) => (v == null ? "" : String(v)).trim();
const TR = /[ğüşıöçĞÜŞİÖÇ]/;

const NETGSM_ERR: Record<string, string> = {
  "20": "Mesaj metni hatalı ya da çok uzun",
  "30": "Kullanıcı adı, şifre ya da API izni/IP kısıtı hatalı",
  "40": "Gönderici başlığı (SMS başlığı) hesapta tanımlı değil",
  "50": "Hesap İYS kontrollü gönderime uygun değil",
  "51": "İYS marka bilgisi bulunamadı",
  "70": "İstek alanları hatalı ya da eksik",
  "80": "Gönderim sınırı aşıldı",
  "85": "Aynı numaraya kısa sürede aynı mesaj sınırı aşıldı",
};

async function netgsm(cfg: SmsCfg, nums: string[], text: string): Promise<SmsOut> {
  const user = s(cfg.username), pass = s(cfg.password), header = s(cfg.header);
  if (!user || !pass || !header) return { ok: false, error: "NetGSM kullanıcı adı, şifre ve SMS başlığı girilmeli" };
  const r = await send(base("https://api.netgsm.com.tr/sms/rest/v2/send"), {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Basic " + Buffer.from(`${user}:${pass}`).toString("base64") },
    body: JSON.stringify({ msgheader: header, encoding: TR.test(text) ? "TR" : undefined, iysfilter: "0", messages: nums.map((no) => ({ msg: text, no })) }),
  });
  const j = (r.json ?? {}) as { code?: string; jobid?: string };
  if (r.status === 200 && j.code === "00") return { ok: true, ref: j.jobid };
  const code = j.code ?? (r.text.trim().match(/^\d{2}$/)?.[0] ?? "");
  return { ok: false, error: code ? `NetGSM: ${NETGSM_ERR[code] ?? "hata kodu " + code}` : `NetGSM yanıtı anlaşılamadı (HTTP ${r.status})` };
}

async function verimor(cfg: SmsCfg, nums: string[], text: string): Promise<SmsOut> {
  const user = s(cfg.username), pass = s(cfg.password), header = s(cfg.header);
  if (!user || !pass) return { ok: false, error: "Verimor hesap numarası ve API şifresi girilmeli" };
  const r = await send(base("https://sms.verimor.com.tr/v2/send.json"), {
    method: "POST",
    headers: { "content-type": "application/json", accept: "*/*" },
    body: JSON.stringify({ username: user, password: pass, source_addr: header || undefined, messages: [{ msg: text, dest: nums.map((n) => "90" + n).join(",") }] }),
  });
  if (r.status === 200 && /^\s*\d+\s*$/.test(r.text)) return { ok: true, ref: r.text.trim() };
  if (r.status === 401) return { ok: false, error: "Verimor: hesap numarası/şifre hatalı ya da sunucu IP'sine izin verilmemiş" };
  if (r.status === 429) return { ok: false, error: "Verimor: dakikalık istek sınırı aşıldı" };
  const code = r.text.trim().match(/^[A-Z_]{3,60}$/)?.[0];
  return { ok: false, error: code ? `Verimor: ${code}` : `Verimor yanıtı anlaşılamadı (HTTP ${r.status})` };
}

const ILETI_ERR: Record<number, string> = { 401: "API anahtarı/hash hatalı ya da API erişimi kapalı", 451: "Aynı mesaj kısa sürede tekrar gönderildi", 452: "Alıcı numarası hatalı", 466: "Numara biçimi hatalı" };
async function iletimerkezi(cfg: SmsCfg, nums: string[], text: string): Promise<SmsOut> {
  const key = s(cfg.apiKey), hash = s(cfg.apiHash), sender = s(cfg.header);
  if (!key || !hash || !sender) return { ok: false, error: "İleti Merkezi API anahtarı, hash ve SMS başlığı girilmeli" };
  const iys = s(cfg.iys) === "1" ? "1" : "0";
  const r = await send(base("https://api.iletimerkezi.com/v1/send-sms/json"), {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ request: { authentication: { key, hash }, order: { sender, iys, ...(iys === "1" ? { iysList: s(cfg.iysList) || "BIREYSEL" } : {}), message: { text, receipents: { number: nums.map((n) => "90" + n) } } } } }),
  });
  const j = (r.json ?? {}) as { response?: { status?: { code?: number }; order?: { id?: string } } };
  const code = Number(j.response?.status?.code ?? r.status);
  if (code === 200) return { ok: true, ref: j.response?.order?.id };
  return { ok: false, error: `İleti Merkezi: ${ILETI_ERR[code] ?? "hata kodu " + code}` };
}

/** Şablonlu HTTP GET: {kullanici} {sifre} {baslik} {numaralar} {numaralar90} {mesaj}; başarı = yanıt "Başarılı yanıt" kalıbına uyar. */
export function fillTemplate(tpl: string, v: Record<string, string>): string {
  return tpl.replace(/\{(kullanici|sifre|baslik|numaralar|numaralar90|mesaj)\}/g, (_, k: string) => encodeURIComponent(v[k] ?? ""));
}
async function template(label: string, cfg: SmsCfg, nums: string[], text: string): Promise<SmsOut> {
  const tpl = s(cfg.sendUrl), okPat = s(cfg.okPattern);
  if (!tpl || !okPat) return { ok: false, error: `${label}: gönderim adresi şablonu ve başarılı yanıt kalıbı girilmeli (sağlayıcının API belgesinden)` };
  let re: RegExp;
  try { re = new RegExp(okPat); } catch { return { ok: false, error: `${label}: başarılı yanıt kalıbı geçersiz` }; }
  const url = fillTemplate(tpl, { kullanici: s(cfg.username), sifre: s(cfg.password), baslik: s(cfg.header), numaralar: nums.join(","), numaralar90: nums.map((n) => "90" + n).join(","), mesaj: text });
  const r = await send(url, { method: "GET" });
  if (r.status >= 200 && r.status < 300 && re.test(r.text)) return { ok: true, ref: r.text.trim().slice(0, 60) };
  return { ok: false, error: `${label}: sağlayıcı gönderimi kabul etmedi (HTTP ${r.status})` };
}

export async function providerSend(key: string, cfg: SmsCfg, nums: string[], text: string): Promise<SmsOut> {
  if (!nums.length) return { ok: false, error: "Geçerli alıcı yok" };
  try {
    switch (key) {
      case "NETGSM": return await netgsm(cfg, nums, text);
      case "VERIMOR": return await verimor(cfg, nums, text);
      case "ILETIMERKEZI": return await iletimerkezi(cfg, nums, text);
      case "POSTAGUVERCINI": return await template("Posta Güvercini", cfg, nums, text);
      case "OZTEKCELL": return await template("Öztekcell", cfg, nums, text);
      default: return { ok: false, error: "Bilinmeyen SMS sağlayıcısı" };
    }
  } catch (e) {
    return { ok: false, error: e instanceof NetError ? e.message : "SMS gönderilirken beklenmeyen hata" };
  }
}

/** "Bağlantıyı test et": SMS göndermeden hesaba bağlanır; bakiye ve onaylı başlıkları döner. Yalnız belgesi doğrulanmış sağlayıcılarda. */
export async function providerCheck(key: string, cfg: SmsCfg): Promise<{ ok: true; lines: string[] } | { ok: false; error: string }> {
  try {
    if (key === "ILETIMERKEZI") {
      const k = s(cfg.apiKey), hash = s(cfg.apiHash);
      if (!k || !hash) return { ok: false, error: "İleti Merkezi API anahtarı ve hash girilmeli" };
      const call = (path: string) => send(base(`https://api.iletimerkezi.com/v1/${path}/json`), {
        method: "POST", headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ request: { authentication: { key: k, hash } } }),
      });
      const b = await call("get-balance");
      const bj = (b.json ?? {}) as { response?: { status?: { code?: number }; balance?: { amount?: number | string; sms?: number | string } } };
      const code = Number(bj.response?.status?.code ?? b.status);
      if (code !== 200) return { ok: false, error: `İleti Merkezi: ${ILETI_ERR[code] ?? "hata kodu " + code}` };
      const h = await call("get-sender");
      const hj = (h.json ?? {}) as { response?: { senders?: { sender?: string[] | string } } };
      const raw = hj.response?.senders?.sender;
      const senders = Array.isArray(raw) ? raw : raw ? [raw] : [];
      const want = s(cfg.header);
      return { ok: true, lines: [
        `Bakiye: ${Number(bj.response?.balance?.amount ?? 0).toLocaleString("tr-TR", { minimumFractionDigits: 2 })} TL (yaklaşık ${bj.response?.balance?.sms ?? "?"} SMS)`,
        `Onaylı başlıklar: ${senders.length ? senders.join(", ") : "yok"}`,
        ...(want && senders.length && !senders.includes(want) ? [`Uyarı: kayıtlı başlık "${want}" onaylı başlıklar arasında yok`] : []),
      ] };
    }
    return { ok: false, error: "Bu sağlayıcı için SMS göndermeden bağlantı testi yok; deneme SMS'i ile deneyin" };
  } catch (e) {
    return { ok: false, error: e instanceof NetError ? e.message : "Bağlantı denenirken beklenmeyen hata" };
  }
}
