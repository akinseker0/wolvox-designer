"use server";
// Müşteri portalı girişi: kayıtlı cep no → SMS ile 6 haneli kod (5 dk geçerli, 5 yanlış denemede geçersiz).
// Deneme numaraları (Otomatik SMS → Müşteri portalı deneme girişi) .env'deki PORTAL_TEST_CODE ile SMS'siz girer.
import { redirect } from "next/navigation";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { normPhone, str } from "@/lib/format";
import { clearPortal, getPortalPhone, setPortal } from "@/lib/portal";
import { allow, clientIp } from "@/lib/rateLimit";
import { createLink } from "@/lib/pay/core";
import { activeSms, deliverSms } from "@/lib/sms/deliver";
import { basicVars } from "@/lib/sms/render";

const back = (q: Record<string, string>) => redirect(`/hesabim?${new URLSearchParams(q).toString()}`);
const hashOf = (phone: string, code: string) => createHash("sha256").update(`${process.env.AUTH_SECRET ?? ""}|portal|${phone}|${code}`).digest("hex");
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const testCode = async (phone: string) => {
  const code = process.env.PORTAL_TEST_CODE ?? "";
  return code && (await db.portalTestNumber.findUnique({ where: { phone } })) ? code : null;
};

// Numaranın kayıtlı olup olmadığı yanıttan anlaşılmasın: kayıtlı olmayan numaraya da aynı mesaj gösterilir.
const SENT_MSG = "Numara kayıtlıysa SMS ile kod gönderildi";

export async function portalRequestCode(fd: FormData) {
  const phone = normPhone(str(fd, "phone"));
  if (!phone || !/^5\d{9}$/.test(phone)) return back({ hata: "Cep telefonunuzu 05xxxxxxxxx biçiminde yazın" });
  // Başkalarının numarasına toplu SMS göndertmeyi (masraf, rahatsızlık) ve numara taramayı sınırla
  const ip = await clientIp();
  if (!(await allow(`portalcode:ip:${ip}`, 10, 3600_000))) return back({ hata: "Çok fazla kod istendi; bir saat sonra tekrar deneyin" });
  const n = await db.customer.count({ where: { deletedAt: null, OR: [{ phone }, { phone2: phone }] } });
  if (!n) return back({ no: phone, ok: SENT_MSG });
  if (await testCode(phone)) return back({ no: phone });

  const now = Date.now();
  const recent = await db.customerPortalOtp.findMany({ where: { phone, createdAt: { gte: new Date(now - 3600_000) } }, select: { createdAt: true } });
  if (recent.some((r) => +r.createdAt > now - 60_000)) return back({ no: phone, ok: SENT_MSG });
  if (recent.length >= 5) return back({ no: phone, ok: SENT_MSG });
  if (!(await allow("portalcode:all", 300, 3600_000))) return back({ hata: "Şu anda kod gönderilemiyor; biraz sonra tekrar deneyin ya da firmayı arayın" });
  const active = await activeSms();
  if (!active) return back({ hata: "Giriş kodu gönderilemiyor: SMS bağlantısı kurulmamış. Lütfen firmayı arayın." });

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const otp = await db.customerPortalOtp.create({ data: { phone, codeHash: hashOf(phone, code), expiresAt: new Date(now + 5 * 60_000) } });
  const render = await basicVars();
  const r = await deliverSms([{ to: phone, text: render(`{firma} müşteri girişi kodunuz: ${code}. Kodu kimseyle paylaşmayın.`) }], { kind: "PORTAL_OTP" }, active);
  if (!r.sent) {
    await db.customerPortalOtp.delete({ where: { id: otp.id } });
    return back({ hata: "Giriş kodu gönderilemedi; biraz sonra tekrar deneyin ya da firmayı arayın" });
  }
  return back({ no: phone, ok: SENT_MSG });
}

export async function portalVerify(fd: FormData) {
  const phone = normPhone(str(fd, "phone")) ?? "";
  const code = str(fd, "code").replace(/\s/g, "");
  if (!/^5\d{9}$/.test(phone)) return back({ hata: "Numara geçersiz" });
  if (!(await allow(`portalverify:ip:${await clientIp()}`, 30, 15 * 60_000))) return back({ no: phone, hata: "Çok fazla deneme; 15 dakika sonra tekrar deneyin" });
  const tc = await testCode(phone);
  if (tc) {
    // Deneme kodu sabit olduğu için tahmin denemeleri numara başına sınırlı
    if (!(await allow(`portaltest:${phone}`, 5, 15 * 60_000))) return back({ no: phone, hata: "Çok fazla deneme; 15 dakika sonra tekrar deneyin" });
    if (!same(code, tc)) return back({ no: phone, hata: "Kod hatalı" });
  } else {
    const otp = await db.customerPortalOtp.findFirst({ where: { phone, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
    if (!otp || otp.attempts >= 5) return back({ no: phone, hata: "Kod hatalı ya da süresi doldu; yeni kod isteyin" });
    if (!/^\d{6}$/.test(code) || !same(hashOf(phone, code), otp.codeHash)) {
      await db.customerPortalOtp.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
      return back({ no: phone, hata: otp.attempts + 1 >= 5 ? "Çok fazla yanlış deneme; yeni kod isteyin" : "Kod hatalı" });
    }
    await db.customerPortalOtp.deleteMany({ where: { phone } });
  }
  await setPortal(phone);
  redirect("/hesabim");
}

export async function portalLogout() {
  await clearPortal();
  redirect("/hesabim");
}

/** Portal "Kartla öde": girişli müşteri için tüm açık alacağın ödeme linkini açar (varsa bekleyeni kullanır). */
export async function portalPay(fd: FormData) {
  const phone = await getPortalPhone();
  if (!phone) return back({ hata: "Oturumunuz kapandı; tekrar giriş yapın" });
  const c = await db.customer.findFirst({ where: { id: str(fd, "customerId"), deletedAt: null, OR: [{ phone }, { phone2: phone }] }, select: { id: true } });
  if (!c) return back({ hata: "Müşteri bulunamadı" });
  if (!(await allow(`pay:portal:${phone}`, 10, 3600_000))) return back({ m: c.id, hata: "Çok fazla deneme yapıldı; biraz sonra tekrar deneyin" });
  const open = await db.paymentLink.findFirst({ where: { customerId: c.id, workOrderId: null, status: "PENDING", expiresAt: { gt: new Date(Date.now() + 3600_000) } }, orderBy: { createdAt: "desc" }, select: { token: true } });
  let token = open?.token;
  if (!token) {
    try { token = (await createLink({ customerId: c.id })).token; }
    catch (e) { return back({ m: c.id, hata: (e as Error).message || "Ödeme sayfası açılamadı" }); }
  }
  redirect(`/odeme/${token}`);
}

/** Portal "Beni arayın": santraldeki Geri aranacak listesine talep düşer (Call: IN, cevapsız, hat PORTAL). Aynı numaradan açık talep varsa yenisi açılmaz. */
export async function portalCallMe(fd: FormData) {
  const phone = await getPortalPhone();
  if (!phone) return back({ hata: "Oturumunuz kapandı; tekrar giriş yapın" });
  const c = await db.customer.findFirst({ where: { id: str(fd, "customerId"), deletedAt: null, OR: [{ phone }, { phone2: phone }] }, select: { id: true } });
  if (!c) return back({ hata: "Müşteri bulunamadı" });
  if (!(await allow(`callme:portal:${phone}`, 3, 3600_000))) return back({ m: c.id, hata: "Talebiniz zaten alındı; en kısa sürede sizi arayacağız" });
  const open = await db.call.findFirst({ where: { line: "PORTAL", fromNumber: phone, callbackDoneAt: null, startedAt: { gte: new Date(Date.now() - 7 * 86400_000) } }, select: { id: true } });
  if (!open) await db.call.create({ data: { direction: "IN", line: "PORTAL", fromNumber: phone, toNumber: "PORTAL", customerId: c.id, startedAt: new Date(), answered: false, note: "Müşteri portalından \"beni arayın\" talebi" } });
  return back({ m: c.id, ok: "Talebiniz alındı; en kısa sürede sizi arayacağız" });
}
