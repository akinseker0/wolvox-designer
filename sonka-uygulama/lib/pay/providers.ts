// Online tahsilat sağlayıcıları: PayTR (iFrame API), iyzico (Checkout Form), Ödeal (ÖdeLink).
// Kart bilgisi hiçbir zaman bu sunucuya gelmez: müşteri kartını yalnız sağlayıcının 3D Secure sayfasına girer.
// Ödemenin sonucu her zaman sağlayıcıdan doğrulanır (PayTR: imzalı bildirim; iyzico ve Ödeal: sağlayıcıya sorgu).
import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { base, NetError, send } from "../net";

export type Cfg = Record<string, unknown>;
const s = (v: unknown) => String(v ?? "").trim();
export const kurus = (tl: number) => Math.round(tl * 100);

export function sameStr(a: string, b: string): boolean {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export type Buyer = { id: string; name: string; phone: string; email: string; address: string; city: string; ip: string };
export type StartResult = { providerRef: string; kind: "redirect" | "iframe"; url: string };
export type CheckResult = { status: "PAID" | "FAILED" | "PENDING"; paymentNo?: string; paidAmount?: number; reason?: string };

// ─────────────────────────── PayTR (iFrame API) ───────────────────────────
// https://dev.paytr.com/iframe-api — token: base64(HMAC-SHA256(merchant_id+user_ip+merchant_oid+email+payment_amount+user_basket+no_installment+max_installment+currency+test_mode+merchant_salt, merchant_key))
// Bildirim: hash = base64(HMAC-SHA256(merchant_oid+merchant_salt+status+total_amount, merchant_key)); yanıt düz "OK".

export async function paytrStart(cfg: Cfg, testMode: boolean, a: { oid: string; amount: number; title: string; buyer: Buyer; okUrl: string; failUrl: string }): Promise<StartResult> {
  const merchantId = s(cfg.merchantId), key = s(cfg.merchantKey), salt = s(cfg.merchantSalt);
  if (!merchantId || !key || !salt) throw new NetError("PayTR mağaza bilgileri eksik");
  const amount = String(kurus(a.amount));
  const basket = Buffer.from(JSON.stringify([[a.title.slice(0, 100), a.amount.toFixed(2), 1]])).toString("base64");
  const noInst = "0", maxInst = "0", currency = "TL", test = testMode ? "1" : "0";
  const hashStr = merchantId + a.buyer.ip + a.oid + a.buyer.email + amount + basket + noInst + maxInst + currency + test;
  const token = createHmac("sha256", key).update(hashStr + salt).digest("base64");
  const body = new URLSearchParams({
    merchant_id: merchantId, user_ip: a.buyer.ip, merchant_oid: a.oid, email: a.buyer.email, payment_amount: amount, paytr_token: token,
    user_basket: basket, debug_on: "0", no_installment: noInst, max_installment: maxInst, user_name: a.buyer.name.slice(0, 60),
    user_address: (a.buyer.address || a.buyer.city || "-").slice(0, 400), user_phone: a.buyer.phone.slice(0, 20),
    merchant_ok_url: a.okUrl, merchant_fail_url: a.failUrl, timeout_limit: "30", currency, test_mode: test, lang: "tr",
  });
  const r = await send(base("https://www.paytr.com/odeme/api/get-token"), { method: "POST", body: body.toString(), headers: { "content-type": "application/x-www-form-urlencoded" }, timeoutMs: 15_000 });
  const j = r.json as { status?: string; token?: string; reason?: string } | null;
  if (j?.status !== "success" || !j.token || !/^[\w-]+$/.test(j.token)) throw new NetError(`PayTR ödeme sayfası açılamadı${j?.reason ? `: ${String(j.reason).slice(0, 150)}` : ""}`);
  return { providerRef: a.oid, kind: "iframe", url: `https://www.paytr.com/odeme/guvenli/${j.token}` };
}

export type PaytrNotice = { merchant_oid: string; status: string; total_amount: string; hash: string; payment_amount?: string; currency?: string; failed_reason_msg?: string; test_mode?: string };

export function paytrVerify(cfg: Cfg, f: PaytrNotice): boolean {
  const key = s(cfg.merchantKey), salt = s(cfg.merchantSalt);
  if (!key || !salt || !f.hash) return false;
  const h = createHmac("sha256", key).update(f.merchant_oid + salt + f.status + f.total_amount).digest("base64");
  return sameStr(h, f.hash);
}

// ─────────────────────────── iyzico (Checkout Form) ───────────────────────────
// Yetki: "IYZWSv2 " + base64("apiKey:"+apiKey+"&randomKey:"+rnd+"&signature:"+hex(HMAC-SHA256(rnd+path+body, secretKey)))

const iyziHost = (test: boolean) => (test ? "https://sandbox-api.iyzipay.com" : "https://api.iyzipay.com");

async function iyziCall(cfg: Cfg, test: boolean, path: string, payload: unknown) {
  const apiKey = s(cfg.apiKey), secret = s(cfg.secretKey);
  if (!apiKey || !secret) throw new NetError("iyzico API bilgileri eksik");
  const body = JSON.stringify(payload);
  const rnd = `${Date.now()}${randomBytes(6).toString("hex")}`;
  const sig = createHmac("sha256", secret).update(rnd + path + body).digest("hex");
  const auth = "IYZWSv2 " + Buffer.from(`apiKey:${apiKey}&randomKey:${rnd}&signature:${sig}`).toString("base64");
  const r = await send(base(iyziHost(test) + path), { method: "POST", body, headers: { authorization: auth, "x-iyzi-rnd": rnd, "content-type": "application/json", accept: "application/json" }, timeoutMs: 15_000 });
  return (r.json ?? {}) as Record<string, unknown>;
}

/** iyzico yanıt imzası: alanlar ":" ile birleşir, HMAC-SHA256 hex. Fiyatlarda sondaki sıfırlar atılır. */
function iyziSig(secret: string, parts: unknown[]): string {
  const norm = (v: unknown) => (typeof v === "number" ? String(v) : String(v ?? ""));
  return createHmac("sha256", secret).update(parts.map(norm).join(":")).digest("hex");
}

export async function iyzicoStart(cfg: Cfg, testMode: boolean, a: { conversationId: string; amount: number; title: string; buyer: Buyer; callbackUrl: string }): Promise<StartResult> {
  const price = a.amount.toFixed(2);
  const [first, ...rest] = a.buyer.name.trim().split(/\s+/);
  const city = a.buyer.city || "Istanbul";
  const addr = a.buyer.address || city;
  const j = await iyziCall(cfg, testMode, "/payment/iyzipos/checkoutform/initialize/auth/ecom", {
    locale: "tr", conversationId: a.conversationId, price, paidPrice: price, currency: "TRY", basketId: a.conversationId, paymentGroup: "PRODUCT",
    callbackUrl: a.callbackUrl, enabledInstallments: [1, 2, 3, 6, 9],
    buyer: { id: a.buyer.id, name: first || "Müşteri", surname: rest.join(" ") || first || "Müşteri", gsmNumber: a.buyer.phone ? `+90${a.buyer.phone}` : undefined, email: a.buyer.email,
      identityNumber: "11111111111", registrationAddress: addr, ip: a.buyer.ip, city, country: "Turkey" },
    billingAddress: { contactName: a.buyer.name, city, country: "Turkey", address: addr },
    basketItems: [{ id: a.conversationId, name: a.title.slice(0, 100), category1: "Hizmet", itemType: "VIRTUAL", price }],
  });
  const token = s(j.token), url = s(j.paymentPageUrl);
  if (j.status !== "success" || !token || !url.startsWith("https://")) throw new NetError(`iyzico ödeme sayfası açılamadı${j.errorMessage ? `: ${String(j.errorMessage).slice(0, 150)}` : ""}`);
  if (j.signature && !sameStr(iyziSig(s(cfg.secretKey), [j.conversationId, j.token]), s(j.signature))) throw new NetError("iyzico yanıt imzası doğrulanamadı");
  const host = new URL(url).hostname;
  if (!host.endsWith(".iyzipay.com") && !host.endsWith(".iyzico.com") && !process.env.MOCK_INTEGRATION_URL) throw new NetError("iyzico beklenmeyen ödeme adresi döndü");
  return { providerRef: token, kind: "redirect", url };
}

export async function iyzicoCheck(cfg: Cfg, testMode: boolean, a: { token: string; conversationId: string; amount: number }): Promise<CheckResult> {
  const j = await iyziCall(cfg, testMode, "/payment/iyzipos/checkoutform/auth/ecom/detail", { locale: "tr", conversationId: a.conversationId, token: a.token });
  if (j.status !== "success") return { status: "PENDING", reason: s(j.errorMessage).slice(0, 200) || undefined };
  if (j.signature) {
    const sig = iyziSig(s(cfg.secretKey), [j.paymentStatus, j.paymentId, j.currency, j.basketId, j.conversationId, j.paidPrice, j.price, j.token]);
    if (!sameStr(sig, s(j.signature))) return { status: "PENDING", reason: "iyzico yanıt imzası doğrulanamadı" };
  }
  const ps = s(j.paymentStatus);
  if (ps === "SUCCESS") {
    if (s(j.basketId) !== a.conversationId || s(j.conversationId) !== a.conversationId) return { status: "FAILED", reason: "Ödeme kaydı bu işleme ait değil" };
    if (s(j.currency) !== "TRY") return { status: "FAILED", reason: "Para birimi uyuşmuyor" };
    if (Math.abs(Number(j.price) - a.amount) > 0.009) return { status: "FAILED", reason: "Tutar uyuşmuyor" };
    if (j.fraudStatus != null && Number(j.fraudStatus) === -1) return { status: "FAILED", reason: "iyzico ödemeyi reddetti" };
    if (j.fraudStatus != null && Number(j.fraudStatus) === 0) return { status: "PENDING", reason: "iyzico ödemeyi inceliyor" };
    return { status: "PAID", paymentNo: s(j.paymentId), paidAmount: Number(j.paidPrice) || a.amount };
  }
  if (ps === "FAILURE") return { status: "FAILED", reason: s(j.errorMessage).slice(0, 200) || "Ödeme başarısız" };
  return { status: "PENDING" };
}

export async function iyzicoTest(cfg: Cfg, testMode: boolean): Promise<string> {
  const j = await iyziCall(cfg, testMode, "/payment/bin/check", { locale: "tr", conversationId: "test", binNumber: "554960" });
  if (j.status !== "success") throw new NetError(`iyzico: ${s(j.errorMessage).slice(0, 150) || "bağlantı reddedildi"}`);
  return "iyzico bağlantısı çalışıyor";
}

// ─────────────────────────── Ödeal (ÖdeLink) ───────────────────────────
// https://docs.odeal.com/sanalpos/tr/odelink — token: POST {ID}/api/v1/auth/odeal/token; link: POST {API}/api/v1/payment-links;
// sonuç: GET {API}/api/v1/transactions?payment_link_id=…&status=completed. Webhook imzası: hex(HMAC-SHA256("<ts>.<gövde>", whsec_…)).

const odealHosts = (test: boolean) => (test ? { id: "https://vpos-id.stg.odeal.com", api: "https://vpos-api.stg.odeal.com" } : { id: "https://vpos-id.odeal.com", api: "https://vpos-api.odeal.com" });

async function odealToken(cfg: Cfg, test: boolean): Promise<string> {
  const id = s(cfg.clientId), secret = s(cfg.clientSecret);
  if (!id || !secret) throw new NetError("Ödeal Client ID / Client Secret eksik");
  const r = await send(base(`${odealHosts(test).id}/api/v1/auth/odeal/token`), { method: "POST", body: JSON.stringify({ client_id: id, client_secret: secret }), headers: { "content-type": "application/json" } });
  const t = (r.json as { token?: { access_token?: string } } | null)?.token?.access_token;
  if (r.status >= 300 || !t) throw new NetError(`Ödeal oturum açılamadı (HTTP ${r.status})`);
  return t;
}

function odealHeaders(cfg: Cfg, token: string, extra: Record<string, string> = {}) {
  const h: Record<string, string> = { authorization: `Bearer ${token}`, "content-type": "application/json", accept: "application/json", ...extra };
  if (s(cfg.merchantNo)) h["x-external-merchant-id"] = s(cfg.merchantNo);
  return h;
}

export async function odealStart(cfg: Cfg, testMode: boolean, a: { idempotencyKey: string; amount: number; title: string; companyName: string; successUrl: string; cancelUrl: string; expiresAt: Date }): Promise<StartResult> {
  const token = await odealToken(cfg, testMode);
  const r = await send(base(`${odealHosts(testMode).api}/api/v1/payment-links`), {
    method: "POST", headers: odealHeaders(cfg, token, { "idempotency-key": a.idempotencyKey }), timeoutMs: 15_000,
    body: JSON.stringify({
      title: a.title.slice(0, 200), amount_mode: "fixed", fixed_amount: kurus(a.amount), currency: "TRY", max_uses: 1, expires_at: a.expiresAt.toISOString(),
      payment_mode: "three_d_secure", installments_disabled: false, success_url: a.successUrl, cancel_url: a.cancelUrl,
      metadata: { "magaza.page": "storefront", "magaza.product_type": "collection", "magaza.display_name": a.companyName.slice(0, 80) },
    }),
  });
  const j = (r.json ?? {}) as { id?: string; storefront_url?: string; checkout_url?: string; code?: string; detail?: string };
  const url = s(j.checkout_url || j.storefront_url);
  if (r.status >= 300 || !j.id || !url.startsWith("https://")) throw new NetError(`Ödeal ödeme linki oluşturulamadı${j.code ? ` (${j.code})` : ""}`);
  if (!new URL(url).hostname.endsWith(".odeal.com") && !process.env.MOCK_INTEGRATION_URL) throw new NetError("Ödeal beklenmeyen ödeme adresi döndü");
  return { providerRef: j.id, kind: "redirect", url };
}

export async function odealCheck(cfg: Cfg, testMode: boolean, a: { linkId: string; amount: number }): Promise<CheckResult> {
  const token = await odealToken(cfg, testMode);
  const q = new URLSearchParams({ payment_link_id: a.linkId, page: "1", page_size: "20" });
  const r = await send(base(`${odealHosts(testMode).api}/api/v1/transactions`) + `?${q}`, { headers: odealHeaders(cfg, token) });
  if (r.status >= 300) return { status: "PENDING", reason: `Ödeal sorgusu yanıt vermedi (HTTP ${r.status})` };
  const items = ((r.json as { items?: { id: string; status: string; amount: number; currency: string }[] } | null)?.items ?? []);
  const ok = items.find((t) => t.status === "completed");
  if (ok) {
    if (ok.currency !== "TRY") return { status: "FAILED", reason: "Para birimi uyuşmuyor" };
    if (Number(ok.amount) < kurus(a.amount)) return { status: "FAILED", reason: "Ödenen tutar eksik" };
    return { status: "PAID", paymentNo: s(ok.id), paidAmount: Number(ok.amount) / 100 };
  }
  const bad = items.find((t) => t.status === "failed");
  return bad && items.every((t) => t.status !== "not_completed") ? { status: "PENDING", reason: "Kart reddedildi; müşteri tekrar deneyebilir" } : { status: "PENDING" };
}

export async function odealDeactivate(cfg: Cfg, testMode: boolean, linkId: string) {
  const token = await odealToken(cfg, testMode);
  await send(base(`${odealHosts(testMode).api}/api/v1/payment-links/${encodeURIComponent(linkId)}/deactivate`), { method: "POST", headers: odealHeaders(cfg, token) });
}

export async function odealTest(cfg: Cfg, testMode: boolean): Promise<string> {
  await odealToken(cfg, testMode);
  return "Ödeal oturumu açıldı (ödeme oluşturulmadı)";
}

export function odealVerifyWebhook(secret: string, ts: string, raw: string, header: string): boolean {
  if (!secret || !ts || !header) return false;
  if (!/^\d+$/.test(ts) || Math.abs(Date.now() / 1000 - Number(ts)) > 600) return false;
  const h = "sha256=" + createHmac("sha256", secret).update(`${ts}.${raw}`).digest("hex");
  return sameStr(h, header.trim());
}

export async function paytrTest(cfg: Cfg): Promise<string> {
  await paytrStart(cfg, true, { oid: `TEST${Date.now()}`, amount: 1, title: "Baglanti testi", buyer: { id: "t", name: "Test", phone: "5000000000", email: "test@example.com", address: "-", city: "-", ip: "85.105.0.1" }, okUrl: "https://example.com/ok", failUrl: "https://example.com/fail" });
  return "PayTR bağlantısı çalışıyor (test ödeme sayfası açıldı, para çekilmedi)";
}
