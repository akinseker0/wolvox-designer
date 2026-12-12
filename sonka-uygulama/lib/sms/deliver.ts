// Etkin SMS sağlayıcısıyla gönderir ve her alıcı için SMS geçmişine yazar.
import "server-only";
import { cfgPlain } from "../integrationCfg";
import { db } from "@/lib/db";
import { SMS_KEYS } from "@/lib/integrations";
import { providerSend, type SmsCfg } from "@/lib/sms/providers";

export const LOG_PROVIDER: Record<string, string> = { OZTEKCELL: "OZTEK", NETGSM: "NETGSM", VERIMOR: "VERIMOR", POSTAGUVERCINI: "POSTAGUVERCINI", ILETIMERKEZI: "ILETIMERKEZI" };

export type Outgoing = { to: string; text: string; customerId?: string | null; workOrderId?: string | null };
export type DeliverResult = { provider: string | null; sent: number; failed: number; firstError?: string; okTo: string[] };

export async function activeSms() {
  const s = await db.integrationSetting.findFirst({ where: { key: { in: SMS_KEYS }, enabled: true } });
  return s ? { key: s.key, cfg: cfgPlain(s.key, s.config) as SmsCfg } : null;
}

/** Aynı metinli alıcılar tek istekte (50'şerlik), farklı metinler ayrı istekte gider. */
export async function deliverSms(items: Outgoing[], meta: { kind: string; sentById?: string | null }, providerOverride?: { key: string; cfg: SmsCfg }): Promise<DeliverResult> {
  const p = providerOverride ?? (await activeSms());
  if (!p) return { provider: null, sent: 0, failed: items.length, firstError: "SMS entegrasyonu aktif değil", okTo: [] };
  const groups = new Map<string, Outgoing[]>();
  for (const it of items) groups.set(it.text, [...(groups.get(it.text) ?? []), it]);
  let sent = 0, failed = 0, firstError: string | undefined;
  const okTo: string[] = [];
  for (const [text, list] of groups) {
    for (let i = 0; i < list.length; i += 50) {
      const chunk = list.slice(i, i + 50);
      const r = await providerSend(p.key, p.cfg, chunk.map((c) => c.to), text);
      if (r.ok) { sent += chunk.length; okTo.push(...chunk.map((c) => c.to)); } else { failed += chunk.length; firstError ??= r.error; }
      await db.smsLog.createMany({
        data: chunk.map((c) => ({
          provider: (LOG_PROVIDER[p.key] ?? null) as never, kind: meta.kind, to: c.to, message: meta.kind === "PORTAL_OTP" || meta.kind === "LOGIN_OTP" ? "(giriş kodu)" : text,
          status: r.ok ? "SENT" : "FAILED", error: r.ok ? (r.ref ? `Sağlayıcı no: ${r.ref}` : null) : r.error,
          customerId: c.customerId ?? null, workOrderId: c.workOrderId ?? null, sentById: meta.sentById ?? null,
        })),
      });
    }
  }
  return { provider: p.key, sent, failed, firstError, okTo };
}
