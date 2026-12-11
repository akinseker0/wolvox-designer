// PayTR ödeme sonucu bildirimi (PayTR panelindeki "Bildirim URL"). İmza doğrulanmadan hiçbir şey yapılmaz.
import { db } from "@/lib/db";
import { n } from "@/lib/format";
import { integration } from "@/lib/integrationCfg";
import { failAttempt, settleAttempt } from "@/lib/pay/core";
import { paytrVerify, type PaytrNotice } from "@/lib/pay/providers";
import { allow, clientIp } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";
const text = (t: string, status = 200) => new Response(t, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

export async function POST(req: Request) {
  const ip = await clientIp();
  const fd = await req.formData().catch(() => null);
  if (!fd) return text("bad request", 400);
  const f = Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v)])) as unknown as PaytrNotice;
  const s = await integration("PAYTR");
  if (!s || !paytrVerify(s.cfg, f)) {
    // Sahte bildirimler: imza tutmuyor. Çok deneyen IP sınırlanır.
    if (!(await allow(`paytr:bad:${ip}`, 20, 600_000))) return text("too many", 429);
    return text("PAYTR notification failed: bad hash", 400);
  }
  const oid = String(f.merchant_oid);
  const at = oid.startsWith("SNK") ? await db.paymentAttempt.findUnique({ where: { providerRef: oid } }) : null;
  if (!at || at.provider !== "PAYTR") return text("OK"); // bize ait değil (ör. bağlantı testi); PayTR tekrar denemesin
  if (f.status === "success") {
    const expected = Math.round(n(at.amount) * 100);
    const sent = Number(f.payment_amount ?? f.total_amount);
    const cur = f.currency ?? "TL";
    if (sent !== expected || (cur !== "TL" && cur !== "TRY")) {
      await db.paymentAttempt.update({ where: { id: at.id }, data: { failReason: `PayTR tutar/para birimi uyuşmadı (${sent / 100} ${cur}); elle kontrol edin` } });
      return text("OK");
    }
    await settleAttempt(at.id, { paymentNo: oid, paidAmount: Number(f.total_amount) / 100 });
  } else {
    await failAttempt(at.id, f.failed_reason_msg ? `PayTR: ${f.failed_reason_msg}` : "Ödeme başarısız");
  }
  return text("OK");
}
