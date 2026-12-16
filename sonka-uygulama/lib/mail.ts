import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { integration } from "./integrationCfg";
import { privateIp } from "./net";
import { readSmtp, smtpSend, smtpErrorText, type MailMsg } from "./mailCore";

/** SMTP açık ve bilgileri tamamsa true (ekranda "Gönder" / "Kaydet" ayrımı için). */
export async function mailReady(): Promise<boolean> {
  const s = await integration("SMTP");
  return !!s?.enabled && typeof readSmtp(s.cfg) !== "string";
}

/** Ayarlar > Entegrasyonlar > E-posta (SMTP) ile gönderir. Hata metni kullanıcıya gösterilebilir. */
export async function sendMail(m: MailMsg): Promise<{ ok: true; messageId: string } | { ok: false; error: string }> {
  const s = await integration("SMTP");
  if (!s?.enabled) return { ok: false, error: "E-posta (SMTP) bağlantısı kapalı; Ayarlar > Entegrasyonlar'dan açın" };
  const cfg = readSmtp(s.cfg);
  if (typeof cfg === "string") return { ok: false, error: cfg };
  const dev = process.env.ALLOW_PRIVATE_INTEGRATION_HOSTS === "1";
  let ip: string;
  if (isIP(cfg.host)) ip = cfg.host;
  else {
    const a = await lookup(cfg.host).catch(() => null);
    if (!a) return { ok: false, error: "SMTP sunucu adı çözülemedi" };
    ip = a.address;
  }
  if (!dev && (cfg.host === "localhost" || cfg.host.endsWith(".local") || privateIp(ip))) return { ok: false, error: "Yerel ağ adresine e-posta bağlantısı kurulmaz" };
  try {
    const r = await smtpSend(cfg, ip, m);
    return { ok: true, messageId: r.messageId };
  } catch (e) {
    return { ok: false, error: smtpErrorText(e) };
  }
}
