// Ödeal ÖdeLink bildirimi (Merchant Portal → Ayarlar → Webhook'lar). İmza doğrulanır; ödeme yine Ödeal'a sorularak işlenir.
import { db } from "@/lib/db";
import { integration } from "@/lib/integrationCfg";
import { checkAttempt } from "@/lib/pay/core";
import { odealVerifyWebhook } from "@/lib/pay/providers";
import { allow, clientIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const raw = (await req.text()).slice(0, 200_000);
  const s = await integration("ODEAL_PAY");
  const secret = String(s?.cfg.webhookSecret ?? "");
  const ok = !!s && odealVerifyWebhook(secret, req.headers.get("x-odeal-timestamp") ?? "", raw, req.headers.get("x-odeal-signature") ?? "");
  if (!ok) {
    if (!(await allow(`odeal:bad:${await clientIp()}`, 20, 600_000))) return new Response("too many", { status: 429 });
    return new Response("invalid signature", { status: 400 });
  }
  let linkId = "";
  try { linkId = String((JSON.parse(raw) as { data?: { object?: { metadata?: { payment_link_id?: string } } } }).data?.object?.metadata?.payment_link_id ?? ""); } catch { /* boş */ }
  const at = linkId ? await db.paymentAttempt.findUnique({ where: { providerRef: linkId } }) : null;
  if (at && at.provider === "ODEAL") await checkAttempt(at);
  return new Response("ok");
}
