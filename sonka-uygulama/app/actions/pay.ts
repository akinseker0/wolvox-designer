"use server";
// Online tahsilat işlemleri: müşterinin ödeme sayfası (oturumsuz) ve personelin link ekranı.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PaymentProvider } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { tl, showPhone, str, optStr } from "@/lib/format";
import { done, fail, UserError } from "@/lib/action";
import { NetError } from "@/lib/net";
import { audit } from "@/lib/audit";
import { allow, clientIp } from "@/lib/rateLimit";
import { appBaseUrl, cancelLink, checkAttempt, createLink, PROVIDER_LABEL, startAttempt, testProvider } from "@/lib/pay/core";
import { deliverSms } from "@/lib/sms/deliver";
import { basicVars } from "@/lib/sms/render";

const PROVIDERS: PaymentProvider[] = ["ODEAL", "PAYTR", "IYZICO"];

/** Müşteri: "Kartla öde". Kart bilgisi sağlayıcının sayfasına girilir, buraya gelmez. */
export async function startPayment(fd: FormData) {
  const token = str(fd, "token");
  const ip = await clientIp();
  if (!(await allow(`pay:start:ip:${ip}`, 20, 600_000)) || !(await allow(`pay:start:link:${token}`, 10, 600_000)))
    redirect(`/odeme/${encodeURIComponent(token)}?hata=${encodeURIComponent("Çok fazla deneme yapıldı; 10 dakika sonra tekrar deneyin")}`);
  let target: string;
  try {
    const r = await startAttempt(token, /^[\d.:a-fA-F]{3,45}$/.test(ip) ? ip : "85.105.0.1");
    target = r.kind === "iframe" ? `/odeme/${token}/kart?d=${r.attemptId}&t=${encodeURIComponent(r.url.split("/").pop() ?? "")}` : r.url;
  } catch (e) {
    // Müşteriye yalnız bizim yazdığımız mesajlar gösterilir; veritabanı vb. iç hata ayrıntısı herkese açık sayfaya çıkmasın
    const known = e instanceof UserError || e instanceof NetError;
    if (!known) console.error(e);
    redirect(`/odeme/${encodeURIComponent(token)}?hata=${encodeURIComponent((known && (e as Error).message) || "Ödeme başlatılamadı; biraz sonra tekrar deneyin")}`);
  }
  redirect(target);
}

/** Personel: müşteri ya da iş emri için ödeme linki oluşturur ve link ekranına gider. */
export async function createPaymentLink(fd: FormData) {
  const me = await requirePerm("finance.payLink");
  if (!(await allow(`pay:link:${me.id}`, 40, 3600_000))) return fail("Bir saatte çok fazla link oluşturuldu; biraz sonra deneyin");
  const workOrderId = optStr(fd, "workOrderId");
  let customerId = optStr(fd, "customerId");
  if (workOrderId && !customerId) customerId = (await db.workOrder.findUnique({ where: { id: workOrderId }, select: { customerId: true } }))?.customerId ?? null;
  if (!customerId) return fail("Müşteri bulunamadı");
  const p = optStr(fd, "provider");
  let id: string;
  try {
    const l = await createLink({ customerId, workOrderId, provider: p && PROVIDERS.includes(p as PaymentProvider) ? (p as PaymentProvider) : null, createdById: me.id });
    id = l.id;
    await audit(me, "CREATE", "PaymentLink", { entityId: l.id, label: `Ödeme linki ${tl(l.amount)} (${PROVIDER_LABEL[l.provider]})`, customerId });
  } catch (e) { return fail((e as Error).message); }
  redirect(`/finans/odeme-linki/${id}`);
}

export async function sendPaymentLinkSms(fd: FormData) {
  const me = await requirePerm("finance.payLink");
  const l = await db.paymentLink.findUnique({ where: { id: str(fd, "id") }, include: { customer: { select: { name: true } } } });
  if (!l || l.status !== "PENDING") return fail("Bekleyen link bulunamadı");
  const phone = str(fd, "phone").replace(/\D/g, "").replace(/^0+/, "").replace(/^90(?=\d{10}$)/, "");
  if (!/^5\d{9}$/.test(phone)) return fail("Geçerli bir cep telefonu yazın (05xx…)");
  if (!(await allow(`pay:sms:${l.id}`, 5, 3600_000)) || !(await allow(`pay:sms:u:${me.id}`, 60, 3600_000))) return fail("Bu link için çok fazla SMS gönderildi; biraz sonra deneyin");
  const url = `${await appBaseUrl()}/odeme/${l.token}`;
  const render = await basicVars();
  const text = render(str(fd, "message") || `Sayın {musteri}, {firma} ödemeniz için: ${url}`, l.customer.name).slice(0, 600);
  if (!text.includes(url)) return fail("Mesajda ödeme linki bulunmalı");
  const r = await deliverSms([{ to: phone, text, customerId: l.customerId, workOrderId: l.workOrderId }], { kind: "PAYLINK", sentById: me.id });
  if (!r.sent) return fail(r.firstError ?? "SMS gönderilemedi");
  await db.paymentLink.update({ where: { id: l.id }, data: { sentTo: phone, sharedAt: new Date(), sharedVia: "SMS" } });
  return done(`SMS gönderildi: ${showPhone(phone)}`);
}

export async function cancelPaymentLink(fd: FormData) {
  const me = await requirePerm("finance.payLink");
  try {
    const l = await cancelLink(str(fd, "id"));
    await audit(me, "UPDATE", "PaymentLink", { entityId: l.id, label: "Ödeme linki iptal edildi", customerId: l.customerId });
  } catch (e) { return fail((e as Error).message); }
  return done("Link iptal edildi");
}

/** "Durumu sorgula": bekleyen denemeleri sağlayıcıya sorar (iyzico, Ödeal). */
export async function checkPaymentLink(fd: FormData) {
  const me = await requirePerm("finance.payLink", "finance.receivables");
  if (!(await allow(`pay:check:${me.id}`, 30, 600_000))) return fail("Çok sık sorgulandı");
  const atts = await db.paymentAttempt.findMany({ where: { linkId: str(fd, "id"), status: { in: ["PENDING", "CANCELLED"] }, providerRef: { not: null } }, orderBy: { createdAt: "desc" }, take: 5 });
  let paid = false;
  for (const a of atts) if ((await checkAttempt(a)) === "PAID") paid = true;
  return done(paid ? "Ödeme doğrulandı ve alacaktan düşüldü" : "Doğrulanmış yeni ödeme yok");
}

export async function testPaymentProvider(fd: FormData) {
  const me = await requirePerm("settings.integrations");
  const p = str(fd, "provider") as PaymentProvider;
  if (!PROVIDERS.includes(p)) return fail("Sağlayıcı seçin");
  if (!(await allow(`pay:test:${me.id}`, 10, 600_000))) return fail("Çok sık denendi");
  try { return done(await testProvider(p)); } catch (e) { return fail((e as Error).message || "Bağlantı kurulamadı"); }
}


/** WhatsApp ile gönderim düğmesine basılınca linki "paylaşıldı" işaretler (sayfayı yönlendirmez). */
export async function markPaymentLinkShared(fd: FormData) {
  const me = await requirePerm("finance.payLink", "finance.receivables");
  const l = await db.paymentLink.findUnique({ where: { id: str(fd, "id") }, select: { id: true, status: true, customerId: true } });
  if (!l || l.status !== "PENDING") return;
  const via = str(fd, "via") === "SMS" ? "SMS" : "WHATSAPP";
  await db.paymentLink.update({ where: { id: l.id }, data: { sharedAt: new Date(), sharedVia: via } });
  await audit(me, "UPDATE", "PaymentLink", { entityId: l.id, label: `Ödeme linki ${via === "SMS" ? "SMS" : "WhatsApp"} ile paylaşıldı`, customerId: l.customerId });
  revalidatePath(`/finans/odeme-linki/${l.id}`);
}
