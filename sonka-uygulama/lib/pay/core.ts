// Online tahsilat akışı: link → ödeme sayfası (/odeme/<token>) → sağlayıcının 3D Secure sayfası → doğrulama → alacaktan düşme.
// Kurallar: tutar her zaman sunucuda hesaplanır; sonuç sağlayıcıdan doğrulanmadan ödendi sayılmaz;
// aynı ödeme ikinci kez işlenmez (deneme kaydı yalnız PENDING iken PAID'e geçer).
import "server-only";
import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import type { PaymentAttempt, PaymentLink, PaymentProvider, Prisma } from "@prisma/client";
import { db } from "../db";
import { n, tl } from "../format";
import { integration } from "../integrationCfg";
import { cashMove, woEvent } from "../ledger";
import { syncCari } from "../cari-core";
import { EVENT } from "../wo";
import { audit } from "../audit";
import { UserError } from "../action";
import { FEATURES } from "../features";
import { companyInfo } from "../quoteData";
import * as P from "./providers";

type Tx = Prisma.TransactionClient;
export const PROVIDER_KEY: Record<PaymentProvider, string> = { ODEAL: "ODEAL_PAY", PAYTR: "PAYTR", IYZICO: "IYZICO" };
export const PROVIDER_LABEL: Record<PaymentProvider, string> = { ODEAL: "Ödeal", PAYTR: "PayTR", IYZICO: "iyzico" };
export const PAY_STATUS: Record<string, string> = { PENDING: "Bekliyor", PAID: "Ödendi", FAILED: "Başarısız", CANCELLED: "İptal", EXPIRED: "Süresi doldu" };
const r2 = (x: number) => Math.round(x * 100) / 100;

export async function enabledProviders() {
  if (!FEATURES.sanalPos) return [];
  const rows = await db.integrationSetting.findMany({ where: { key: { in: Object.values(PROVIDER_KEY) }, enabled: true } });
  return (Object.keys(PROVIDER_KEY) as PaymentProvider[])
    .map((p) => ({ provider: p, row: rows.find((r) => r.key === PROVIDER_KEY[p]) }))
    .filter((x) => x.row)
    .map((x) => ({ provider: x.provider, label: PROVIDER_LABEL[x.provider], isDefault: x.row!.isDefault, testMode: x.row!.testMode }));
}

async function providerCfg(p: PaymentProvider) {
  const s = await integration(PROVIDER_KEY[p]);
  if (!s?.enabled) throw new UserError(`${PROVIDER_LABEL[p]} online tahsilat kapalı`);
  return s;
}

/** Dışarıdan erişilen adres: APP_URL, yoksa isteğin adresi. */
export async function appBaseUrl(): Promise<string> {
  const env = (process.env.APP_URL ?? "").trim().replace(/\/$/, "");
  if (env) return env;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto.split(",")[0]}://${host.split(",")[0]}`;
}

export type ScopeItem = { kind: "wo" | "sale"; id: string; label: string; remaining: number; date: Date };

/** Linkin kapsadığı açık alacaklar (eskiden yeniye). Partner işleri dahil değil. */
export async function linkScope(tx: Tx | typeof db, l: { customerId: string; workOrderId: string | null }): Promise<ScopeItem[]> {
  const wos = await tx.workOrder.findMany({
    where: { customerId: l.customerId, ...(l.workOrderId ? { id: l.workOrderId } : {}), status: { in: ["DONE", "COMPLETED"] }, ...(FEATURES.partner ? { partnerId: null } : {}), partnerCollectedAt: null },
    select: { id: true, orderNo: true, totalAmount: true, doneAt: true, createdAt: true, service: { select: { name: true } }, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } },
  });
  const items: ScopeItem[] = wos.map((w) => ({
    kind: "wo" as const, id: w.id, label: `${w.service?.name ?? "Servis"} (servis ${w.orderNo})`, date: w.doneAt ?? w.createdAt,
    remaining: r2(n(w.totalAmount) - w.payments.reduce((s, p) => s + n(p.amount), 0)),
  }));
  if (!l.workOrderId) {
    const sales = await tx.sale.findMany({ where: { customerId: l.customerId, cancelledAt: null }, select: { id: true, saleNo: true, total: true, createdAt: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } } });
    items.push(...sales.map((s) => ({ kind: "sale" as const, id: s.id, label: `Mağaza satışı ${s.saleNo}`, date: s.createdAt, remaining: r2(n(s.total) - s.payments.reduce((a, p) => a + n(p.amount), 0)) })));
  }
  return items.filter((i) => i.remaining > 0.009).sort((a, b) => +a.date - +b.date);
}
export const scopeTotal = (items: ScopeItem[]) => r2(items.reduce((s, i) => s + i.remaining, 0));

/** Ödeme linki oluşturur (personel ekranı ya da müşteri portalı). Tutar o anki alacaktır. */
export async function createLink(a: { customerId: string; workOrderId?: string | null; provider?: PaymentProvider | null; createdById?: string | null }): Promise<PaymentLink> {
  if (!FEATURES.sanalPos) throw new UserError("Online tahsilat kullanılmıyor; tahsilatı elle girin");
  const customer = await db.customer.findUnique({ where: { id: a.customerId }, select: { id: true, partnerId: true } });
  if (!customer) throw new UserError("Müşteri bulunamadı");
  if (FEATURES.partner && customer.partnerId) throw new UserError("Partner müşterilerinde ödeme linki yok; kalanı partner tahsil eder");
  if (a.workOrderId) {
    const wo = await db.workOrder.findUnique({ where: { id: a.workOrderId }, select: { customerId: true, partnerId: true } });
    if (!wo || wo.customerId !== a.customerId) throw new UserError("Servis bulunamadı");
    if (FEATURES.partner && wo.partnerId) throw new UserError("Partner işlerinde ödeme linki yok");
  }
  const enabled = await enabledProviders();
  if (!enabled.length) throw new UserError("Açık online tahsilat sağlayıcısı yok (Ayarlar → Entegrasyonlar)");
  const chosen = (a.provider && enabled.find((e) => e.provider === a.provider)) || enabled.find((e) => e.isDefault) || enabled[0];
  const s = await providerCfg(chosen.provider);
  let bankAccountId = String(s.cfg.bankAccountId ?? "") || null;
  if (bankAccountId && !(await db.bankAccount.count({ where: { id: bankAccountId } }))) bankAccountId = null;
  bankAccountId ??= (await db.bankAccount.findFirst({ where: { isDefault: true, currency: "TRY" }, select: { id: true } }))?.id ?? null;
  if (!bankAccountId) throw new UserError(`${chosen.label} ayarında tahsilatın yazılacağı banka hesabını seçin`);
  const total = scopeTotal(await linkScope(db, { customerId: a.customerId, workOrderId: a.workOrderId ?? null }));
  if (total <= 0.009) throw new UserError("Bu müşterinin ödenecek açık alacağı yok");
  const days = Math.min(Math.max(Number(s.cfg.linkValidityDays) || 15, 1), 60);
  return db.paymentLink.create({
    data: {
      provider: chosen.provider, customerId: a.customerId, workOrderId: a.workOrderId ?? null, amount: total, bankAccountId,
      token: randomBytes(24).toString("base64url"), expiresAt: new Date(Date.now() + days * 86400_000), createdById: a.createdById ?? null,
    },
  });
}

/** Süresi geçen bekleyen linkleri kapatır (okurken çağrılır). */
export async function expireLinks() {
  await db.paymentLink.updateMany({ where: { status: "PENDING", expiresAt: { lt: new Date() } }, data: { status: "EXPIRED" } });
}

export async function linkByToken(token: string) {
  if (!/^[\w-]{20,64}$/.test(token)) return null;
  const l = await db.paymentLink.findUnique({ where: { token }, include: { customer: { select: { id: true, name: true, phone: true, email: true } } } });
  if (l && l.status === "PENDING" && l.expiresAt < new Date()) return { ...(await db.paymentLink.update({ where: { id: l.id }, data: { status: "EXPIRED" } })), customer: l.customer };
  return l;
}

/** "Kartla öde": güncel alacakla sağlayıcıda ödeme oturumu açar, müşteriyi oraya gönderir. */
export async function startAttempt(token: string, ip: string): Promise<{ attemptId: string; kind: "redirect" | "iframe"; url: string }> {
  const l = await linkByToken(token);
  if (!l) throw new UserError("Ödeme linki bulunamadı");
  if (l.status !== "PENDING") throw new UserError(l.status === "PAID" ? "Bu link ile ödeme zaten yapıldı" : "Bu ödeme linki artık geçerli değil");
  const s = await providerCfg(l.provider);
  const items = await linkScope(db, l);
  const amount = scopeTotal(items);
  if (amount <= 0.009) {
    await db.paymentLink.update({ where: { id: l.id }, data: { status: "CANCELLED", note: "Ödenecek borç kalmadı" } });
    throw new UserError("Ödenecek borcunuz kalmadı");
  }
  if (l.provider === "ODEAL") {
    // Önceki açık Ödeal linkleri kapatılır: müşteri aynı borcu iki ayrı linkten ödemesin.
    const prev = await db.paymentAttempt.findMany({ where: { linkId: l.id, status: "PENDING", providerRef: { not: null } } });
    for (const a of prev) {
      if ((await checkAttempt(a)) === "PAID") throw new UserError("Bu link ile ödeme zaten yapıldı");
      await P.odealDeactivate(s.cfg, a.testMode, a.providerRef!).catch(() => {});
      await db.paymentAttempt.updateMany({ where: { id: a.id, status: "PENDING" }, data: { status: "CANCELLED", failReason: "Yeni ödeme denemesi açıldı" } });
    }
  }
  const at = await db.paymentAttempt.create({ data: { linkId: l.id, provider: l.provider, amount, testMode: s.testMode, ip } });
  if (Math.abs(n(l.amount) - amount) > 0.009) await db.paymentLink.update({ where: { id: l.id }, data: { amount } });
  const co = await companyInfo();
  const baseUrl = await appBaseUrl();
  const back = `${baseUrl}/odeme/${l.token}?d=${at.id}`;
  const title = items.length === 1 ? items[0].label : `${co.name} servis ödemesi`;
  const addr = await db.customerAddress.findFirst({ where: { customerId: l.customerId, isPrimary: true, deletedAt: null }, select: { city: true, district: true, neighborhood: true, street: true, buildingNo: true } });
  const buyer: P.Buyer = {
    id: l.customerId, name: l.customer.name || "Müşteri", phone: l.customer.phone ?? "5000000000", ip,
    email: l.customer.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(l.customer.email) ? l.customer.email : `musteri-${l.customerId.slice(-8)}@${new URL(baseUrl).hostname.replace(/^localhost$/, "example.com")}`,
    address: addr ? [addr.neighborhood, addr.street, addr.buildingNo, addr.district].filter(Boolean).join(" ") : "", city: addr?.city ?? "",
  };
  try {
    let r: P.StartResult;
    if (l.provider === "PAYTR") r = await P.paytrStart(s.cfg, s.testMode, { oid: `SNK${at.id}`, amount, title, buyer, okUrl: back, failUrl: `${back}&f=1` });
    else if (l.provider === "IYZICO") r = await P.iyzicoStart(s.cfg, s.testMode, { conversationId: at.id, amount, title, buyer, callbackUrl: `${baseUrl}/api/odeme/iyzico/donus?d=${at.id}` });
    else r = await P.odealStart(s.cfg, s.testMode, { idempotencyKey: at.id, amount, title, companyName: co.name, successUrl: back, cancelUrl: `${back}&f=1`, expiresAt: new Date(Date.now() + 86400_000) });
    await db.paymentAttempt.update({ where: { id: at.id }, data: { providerRef: r.providerRef } });
    return { attemptId: at.id, kind: r.kind, url: r.url };
  } catch (e) {
    await db.paymentAttempt.update({ where: { id: at.id }, data: { status: "FAILED", failReason: (e as Error).message.slice(0, 300) } });
    throw new UserError("Ödeme sayfası şu an açılamadı; biraz sonra tekrar deneyin");
  }
}

async function systemUserId(tx: Tx): Promise<string> {
  const u = await tx.user.findFirst({ where: { role: { code: "SUPERADMIN" }, isActive: true }, orderBy: { createdAt: "asc" }, select: { id: true } })
    ?? await tx.user.findFirst({ orderBy: { createdAt: "asc" }, select: { id: true } });
  if (!u) throw new Error("Kullanıcı yok");
  return u.id;
}

/** Doğrulanmış ödemeyi işler: alacaklara dağıtır, banka hesabına yazar. Aynı deneme ikinci kez işlenmez. */
export async function settleAttempt(attemptId: string, r: { paymentNo?: string; paidAmount?: number }): Promise<boolean> {
  const done = await db.$transaction(async (tx) => {
    const flip = await tx.paymentAttempt.updateMany({ where: { id: attemptId, status: { in: ["PENDING", "FAILED", "CANCELLED"] } }, data: { status: "PAID", paidAt: new Date(), providerPaymentNo: r.paymentNo ?? null, checkedAt: new Date() } });
    if (!flip.count) return null;
    const at = await tx.paymentAttempt.findUniqueOrThrow({ where: { id: attemptId }, include: { link: true } });
    const l = at.link;
    const userId = l.createdById ?? (await systemUserId(tx));
    const amount = n(at.amount);
    const bankAccountId = l.bankAccountId;
    const label = `Online ödeme · ${PROVIDER_LABEL[at.provider]}${at.testMode ? " (TEST)" : ""}${r.paymentNo ? ` · ${r.paymentNo}` : ""}`;
    let left = amount;
    for (const it of await linkScope(tx, l)) {
      if (left <= 0.009) break;
      const part = r2(Math.min(left, it.remaining));
      await tx.payment.create({ data: { workOrderId: it.kind === "wo" ? it.id : null, saleId: it.kind === "sale" ? it.id : null, amount: part, method: "CARD", bankAccountId, note: label, createdById: userId } });
      if (it.kind === "wo") await woEvent(tx, it.id, null, EVENT.PAYMENT, `${tl(part)} · ${label}`, { amount: part });
      else await syncCari(tx, "Sale", it.id);
      left = r2(left - part);
    }
    if (bankAccountId) await cashMove(tx, { bankAccountId, amount, method: "CARD", kind: "TAHSILAT", refType: "PaymentLink", refId: l.id, note: label, userId });
    const extra = left > 0.009 ? `${tl(left)} fazla ödendi (o sırada alacak azalmıştı); iade ya da mahsup için kontrol edin.` : null;
    const charged = r.paidAmount && Math.abs(r.paidAmount - amount) > 0.009 ? `Karttan çekilen ${tl(r.paidAmount)} (taksit farkı dahil).` : null;
    await tx.paymentLink.update({
      where: { id: l.id },
      data: { status: "PAID", paidAt: new Date(), paidAmount: r2(n(l.paidAmount) + amount), providerPaymentNo: r.paymentNo ?? l.providerPaymentNo, note: [l.note, extra, charged].filter(Boolean).join(" ") || null },
    });
    return { l, amount, extra };
  });
  if (!done) return false;
  await audit(null, "CREATE", "Payment", { entityId: done.l.id, label: `Online ödeme ${tl(done.amount)} (${PROVIDER_LABEL[done.l.provider]})${done.extra ? " · fazla ödeme" : ""}`, customerId: done.l.customerId, isSystem: true });
  return true;
}

export async function failAttempt(attemptId: string, reason: string) {
  await db.paymentAttempt.updateMany({ where: { id: attemptId, status: "PENDING" }, data: { status: "FAILED", failReason: reason.slice(0, 300), checkedAt: new Date() } });
}

/** iyzico / Ödeal: sonucu sağlayıcıya sorar. PayTR sonucu yalnız imzalı bildirimle gelir. */
export async function checkAttempt(at: PaymentAttempt): Promise<PaymentAttempt["status"]> {
  if (at.status === "PAID" || !at.providerRef || at.provider === "PAYTR") return at.status;
  const s = await integration(PROVIDER_KEY[at.provider]);
  if (!s) return at.status;
  await db.paymentAttempt.update({ where: { id: at.id }, data: { checkedAt: new Date() } });
  let r: P.CheckResult;
  try {
    r = at.provider === "IYZICO"
      ? await P.iyzicoCheck(s.cfg, at.testMode, { token: at.providerRef, conversationId: at.id, amount: n(at.amount) })
      : await P.odealCheck(s.cfg, at.testMode, { linkId: at.providerRef, amount: n(at.amount) });
  } catch { return "PENDING"; }
  if (r.status === "PAID") { await settleAttempt(at.id, r); return "PAID"; }
  if (r.status === "FAILED") { await failAttempt(at.id, r.reason ?? "Ödeme başarısız"); return at.status === "PENDING" ? "FAILED" : at.status; }
  if (r.reason) await db.paymentAttempt.update({ where: { id: at.id }, data: { failReason: r.reason.slice(0, 300) } });
  return at.status;
}

/** Link iptali: bekleyen Ödeal linki sağlayıcıda da kapatılır (kart bilgisi ya da para hareketi yok). */
export async function cancelLink(id: string) {
  const l = await db.paymentLink.findUnique({ where: { id }, include: { attempts: { where: { status: "PENDING" } } } });
  if (!l || l.status !== "PENDING") throw new UserError("Yalnız bekleyen link iptal edilir");
  await db.paymentLink.update({ where: { id }, data: { status: "CANCELLED" } });
  await db.paymentAttempt.updateMany({ where: { linkId: id, status: "PENDING" }, data: { status: "CANCELLED" } });
  if (l.provider === "ODEAL") {
    const s = await integration("ODEAL_PAY");
    for (const a of l.attempts) if (s && a.providerRef) await P.odealDeactivate(s.cfg, a.testMode, a.providerRef).catch(() => {});
  }
  return l;
}

export async function testProvider(p: PaymentProvider): Promise<string> {
  const s = await integration(PROVIDER_KEY[p]);
  if (!s) throw new UserError("Önce bilgileri kaydedin");
  if (p === "PAYTR") return P.paytrTest(s.cfg);
  if (p === "IYZICO") return P.iyzicoTest(s.cfg, s.testMode);
  return P.odealTest(s.cfg, s.testMode);
}
