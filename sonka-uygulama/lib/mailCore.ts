// [MÜŞTERİ 8b.11] E-posta gönderimi (SMTP, nodemailer). server-only içermez: deneme betiği de kullanır.
// Bağlantı, denetlenmiş IP'ye kurulur (TLS sertifikası yine sunucu adına göre doğrulanır); ad sonradan yerel ağa çevrilemez.
import nodemailer from "nodemailer";

export type SmtpCfg = { host: string; port: number; security: "SSL" | "STARTTLS"; username: string; password: string; fromName?: string; fromEmail?: string };
export type MailMsg = { to: string; subject: string; text: string; replyTo?: string | null; attachments?: { filename: string; content: Buffer; contentType?: string }[] };

export const EMAIL_RE = /^[^@\s<>,;"]+@[^@\s<>,;"]+\.[^@\s<>,;"]+$/;

/** Ayar kaydından SMTP bilgisi; eksikse hata metni. */
export function readSmtp(c: Record<string, unknown>): SmtpCfg | string {
  const s = (k: string) => (typeof c[k] === "string" ? (c[k] as string).trim() : c[k] != null ? String(c[k]) : "");
  const host = s("host").toLowerCase();
  const port = Number(s("port") || 465);
  if (!host || !/^[a-z0-9.-]+$/.test(host)) return "SMTP sunucusu girilmemiş ya da geçersiz";
  if (!Number.isInteger(port) || port < 1 || port > 65535) return "SMTP portu geçersiz";
  if (!s("username") || !s("password")) return "SMTP kullanıcı adı ve şifresi girilmeli";
  const fromEmail = s("fromEmail") || s("username");
  if (!EMAIL_RE.test(fromEmail)) return "Gönderen e-posta adresi geçersiz";
  return { host, port, security: s("security") === "STARTTLS" ? "STARTTLS" : "SSL", username: s("username"), password: s("password"), fromName: s("fromName").replace(/["\r\n]/g, "").slice(0, 80), fromEmail };
}

/** ip: bağlanılacak (denetlenmiş) adres; host TLS adı için kalır. */
export async function smtpSend(cfg: SmtpCfg, ip: string, m: MailMsg, opts: { allowInsecureTls?: boolean } = {}) {
  if (!EMAIL_RE.test(m.to)) throw new Error("Alıcı e-posta adresi geçersiz");
  const t = nodemailer.createTransport({
    host: ip, port: cfg.port, secure: cfg.security === "SSL", requireTLS: cfg.security === "STARTTLS",
    auth: { user: cfg.username, pass: cfg.password },
    tls: { servername: cfg.host, rejectUnauthorized: !opts.allowInsecureTls },
    connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 30000,
  });
  try {
    const info = await t.sendMail({
      from: cfg.fromName ? { name: cfg.fromName, address: cfg.fromEmail! } : cfg.fromEmail,
      to: m.to, subject: m.subject.replace(/[\r\n]+/g, " ").slice(0, 200), text: m.text,
      ...(m.replyTo && EMAIL_RE.test(m.replyTo) ? { replyTo: m.replyTo } : {}),
      attachments: m.attachments,
    });
    return { messageId: info.messageId, accepted: info.accepted.map(String) };
  } finally { t.close(); }
}

/** Kullanıcıya gösterilecek kısa hata (şifre ya da sunucu yanıtının tamamı yazılmaz). */
export function smtpErrorText(e: unknown): string {
  const x = e as { code?: string; responseCode?: number; message?: string };
  if (x?.code === "EAUTH") return "SMTP kullanıcı adı ya da şifresi kabul edilmedi";
  if (x?.code === "ETIMEDOUT" || x?.code === "ECONNECTION" || x?.code === "ESOCKET") return "SMTP sunucusuna bağlanılamadı (sunucu, port ve güvenlik ayarını kontrol edin)";
  if (x?.code === "EENVELOPE") return "Alıcı adresi sunucu tarafından reddedildi";
  if (x?.responseCode) return `SMTP sunucusu reddetti (kod ${x.responseCode})`;
  return "E-posta gönderilemedi";
}
