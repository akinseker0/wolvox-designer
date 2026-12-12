"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { clearSession, getUser, requirePerm, sessionCutoff, setSession, requireUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { normPhone, str } from "@/lib/format";
import { done, fail } from "@/lib/action";
import type { UiSkin } from "@prisma/client";
import { randomInt } from "node:crypto";
import { allow, clientIp, hits, record } from "@/lib/rateLimit";
import { checkTotp, clearPending, getPending, loginCodeHash, sameHex, setPending } from "@/lib/twofa";
import { activeSms, deliverSms } from "@/lib/sms/deliver";
import { basicVars } from "@/lib/sms/render";
import { safeLocalPath } from "@/lib/safePath";

// Kullanıcı yoksa da bir bcrypt karşılaştırması yapılır: yanıt süresinden hangi e-postanın kayıtlı olduğu anlaşılmasın.
const DUMMY_HASH = bcrypt.hashSync("sonka-olmayan-kullanici", 10);

const safeNext = (next: string) => safeLocalPath(next, "/");
const loginErr = (m: string) => redirect(`/login?hata=${encodeURIComponent(m)}`);
const codeErr = (m: string) => redirect(`/login/dogrula?hata=${encodeURIComponent(m)}`);
const FAIL_WINDOW = 15 * 60_000;

/** Giriş kayıtları için cihaz ve sayfa bilgisi (İşlem geçmişinde "Cihaz" ve "Sayfa"). */
async function reqMeta() {
  try {
    const h = await headers();
    const ref = h.get("referer");
    return { userAgent: h.get("user-agent")?.slice(0, 400) ?? null, path: ref ? new URL(ref).pathname : null };
  } catch { return { userAgent: null, path: null }; }
}

/** Hatalı ikinci adım kodu işlem geçmişine yazılır (16-ayarlar.md satır 15). */
async function logBadCode(u: { id: string; name: string }, kind: string) {
  await db.auditLog.create({ data: { action: "LOGIN_FAILED", entityType: "User", entityId: u.id, entityLabel: `${u.name}: hatalı ${kind}`, isSystem: false, ip: await clientIp(), ...(await reqMeta()) } });
}

export async function login(fd: FormData) {
  const email = str(fd, "email").toLowerCase().slice(0, 200);
  const password = str(fd, "password").slice(0, 200);
  const next = safeNext(str(fd, "next") || "/");
  const ip = await clientIp();
  // Kaba kuvvet koruması: aynı e-postaya 8, aynı IP'den 30 hatalı deneme / 15 dk
  if ((await hits(`loginfail:e:${email}`, FAIL_WINDOW)) >= 8 || (await hits(`loginfail:ip:${ip}`, FAIL_WINDOW)) >= 30)
    return loginErr("Çok fazla hatalı deneme; 15 dakika sonra tekrar deneyin");
  const u = await db.user.findUnique({ where: { email }, include: { role: true } });
  const pwOk = await bcrypt.compare(password, u?.passwordHash ?? DUMMY_HASH);
  const ok = u && u.isActive && pwOk;
  if (!ok) {
    await Promise.all([record(`loginfail:e:${email}`), record(`loginfail:ip:${ip}`)]);
    await db.auditLog.create({ data: { action: "LOGIN_FAILED", entityType: "User", entityLabel: email, isSystem: false, ip, ...(await reqMeta()) } });
    return loginErr("E-posta veya şifre hatalı");
  }
  // İkinci adım (16-ayarlar.md: kullanıcı başına SMS kodu / doğrulama uygulaması)
  if (u!.totpEnabled || u!.smsOtpEnabled) {
    await setPending(u!.id, next);
    if (!u!.totpEnabled && u!.smsOtpEnabled) {
      const r = await sendLoginSms(u!.id);
      if (r) return codeErr(r);
    }
    redirect("/login/dogrula");
  }
  await finishLogin(u!.id, next);
}

async function finishLogin(uid: string, next: string, method?: string) {
  const u = await db.user.findUniqueOrThrow({ where: { id: uid }, include: { role: true } });
  await setSession({ uid: u.id });
  await db.auditLog.create({ data: { action: "LOGIN", entityType: "User", entityId: u.id, entityLabel: method ? `${u.name} (${method})` : u.name, userId: u.id, userRole: u.role.name, ip: await clientIp(), ...(await reqMeta()) } });
  redirect(safeNext(next));
}

/** SMS ile giriş kodu gönderir; hata varsa mesajı döner. Dakikada 1, saatte en çok 5 kod. */
async function sendLoginSms(uid: string): Promise<string | null> {
  const u = await db.user.findUnique({ where: { id: uid } });
  if (!u?.phone) return "Hesabınızda cep telefonu yok; yöneticinize başvurun";
  const now = Date.now();
  const recent = await db.loginOtp.findMany({ where: { userId: uid, createdAt: { gte: new Date(now - 3600_000) } }, select: { createdAt: true } });
  if (recent.some((r) => +r.createdAt > now - 60_000)) return "Yeni kod için bir dakika bekleyin";
  if (recent.length >= 5) return "Çok fazla kod istendi; bir saat sonra tekrar deneyin";
  const active = await activeSms();
  if (!active) return "SMS bağlantısı kurulu değil; yöneticinize başvurun";
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const otp = await db.loginOtp.create({ data: { userId: uid, codeHash: loginCodeHash(uid, code), expiresAt: new Date(now + 5 * 60_000) } });
  const render = await basicVars();
  const r = await deliverSms([{ to: u.phone, text: render(`{firma} giriş kodunuz: ${code}. Kodu kimseyle paylaşmayın.`) }], { kind: "LOGIN_OTP", sentById: uid }, active);
  if (!r.sent) { await db.loginOtp.delete({ where: { id: otp.id } }); return "Kod gönderilemedi; biraz sonra tekrar deneyin"; }
  return null;
}

export async function resendLoginSms() {
  const p = await getPending();
  if (!p) return loginErr("Süre doldu; yeniden giriş yapın");
  const u = await db.user.findUnique({ where: { id: p.uid } });
  if (!u?.smsOtpEnabled) return codeErr("SMS kodu bu hesapta açık değil");
  const r = await sendLoginSms(p.uid);
  redirect(r ? `/login/dogrula?hata=${encodeURIComponent(r)}` : `/login/dogrula?sms=1&ok=${encodeURIComponent("Kod SMS ile gönderildi")}`);
}

/** /login/dogrula: doğrulama uygulaması kodu (ilk girişte eşleme dahil) ya da SMS kodu */
export async function verifyLoginCode(fd: FormData) {
  const p = await getPending();
  if (!p) return loginErr("Süre doldu; yeniden giriş yapın");
  const method = str(fd, "method");
  const code = str(fd, "code").replace(/\s/g, "");
  const u = await db.user.findUnique({ where: { id: p.uid } });
  if (!u || !u.isActive) { await clearPending(); return loginErr("Hesap bulunamadı"); }
  if (!(await allow(`2fa:${u.id}`, 10, FAIL_WINDOW))) return codeErr("Çok fazla deneme; 15 dakika sonra tekrar deneyin");

  if (method === "totp" && u.totpEnabled && u.totpSecret) {
    const step = checkTotp(u.totpSecret, code, u.totpLastStep);
    if (step == null) { await logBadCode(u, "doğrulama uygulaması kodu"); return codeErr("Kod hatalı ya da süresi geçti"); }
    await db.user.update({ where: { id: u.id }, data: { totpLastStep: step, totpConfirmed: true } });
  } else if (method === "sms" && u.smsOtpEnabled) {
    const otp = await db.loginOtp.findFirst({ where: { userId: u.id, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
    if (!otp || otp.attempts >= 5) return redirect(`/login/dogrula?sms=1&hata=${encodeURIComponent("Kodun süresi doldu; yeni kod isteyin")}`);
    if (!/^\d{6}$/.test(code) || !sameHex(loginCodeHash(u.id, code), otp.codeHash)) {
      await db.loginOtp.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
      await logBadCode(u, "SMS kodu");
      return redirect(`/login/dogrula?sms=1&hata=${encodeURIComponent("Kod hatalı")}`);
    }
    await db.loginOtp.deleteMany({ where: { userId: u.id } });
  } else return codeErr("Geçersiz istek");

  await clearPending();
  await finishLogin(u.id, p.next, method === "totp" ? "doğrulama uygulamasıyla" : "SMS koduyla");
}


export async function logout() {
  const u = await getUser();
  if (u) await audit(u, "LOGOUT", "User", { entityId: u.id, label: u.name });
  await clearSession();
  redirect("/login");
}

/** Süperadmin başka kullanıcı gibi görüntüler ("Bu kullanıcı olarak giriş yap", 16-ayarlar). Süperadmin taklit edilemez. */
export async function impersonateUser(fd: FormData) {
  const me = await requirePerm("users.manage");
  if (!me.isSuper) return fail("Bu kullanıcı olarak giriş yalnız süperadmin içindir");
  const id = str(fd, "id");
  const target = await db.user.findUnique({ where: { id }, include: { role: true } });
  if (!target || !target.isActive) return fail("Kullanıcı bulunamadı veya pasif");
  if (target.role.code === "SUPERADMIN") return fail("Süperadmin hesabı taklit edilemez");
  await audit(me, "UPDATE", "User", { entityId: id, label: `${target.name} olarak görüntüleme başladı` });
  await setSession({ uid: id, imp: me.impersonatorId ?? me.id });
  redirect("/");
}

export async function stopImpersonating() {
  const me = await requireUser();
  if (!me.impersonatorId) redirect("/");
  await setSession({ uid: me.impersonatorId });
  redirect("/ayarlar/kullanicilar");
}

export async function setUiSkin(fd: FormData) {
  const me = await requireUser();
  const skin = str(fd, "skin") as UiSkin;
  if (!["KLASIK", "MODERN", "RENKLI"].includes(skin)) return fail("Geçersiz görünüm");
  await db.user.update({ where: { id: me.id }, data: { uiSkin: skin } });
  return done();
}

export async function changeOwnPassword(fd: FormData) {
  const me = await requireUser();
  const cur = str(fd, "current"), p1 = str(fd, "password"), p2 = str(fd, "passwordConfirm");
  const u = await db.user.findUniqueOrThrow({ where: { id: me.id } });
  if (!(await bcrypt.compare(cur, u.passwordHash))) return fail("Mevcut şifre yanlış");
  if (p1.length < 8) return fail("Şifre en az 8 karakter olmalı");
  if (p1 !== p2) return fail("Şifreler aynı değil");
  await db.user.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(p1, 10), sessionsValidAfter: sessionCutoff() } });
  if (!me.impersonatorId) await setSession({ uid: me.id });
  await audit(me, "UPDATE", "User", { entityId: me.id, label: me.name, changes: [{ field: "password", label: "Şifre", before: "•••", after: "•••" }] });
  return done("Şifre değiştirildi; diğer cihazlardaki oturumlar kapandı");
}

/** /ayarlar/profil "Kaydet": ad, telefon (santral tıkla-ara için cep); şifre alanları boşsa şifre değişmez */
export async function saveProfile(fd: FormData) {
  const me = await requireUser();
  const name = str(fd, "name");
  if (!name) return fail("Adınızı yazın");
  const rawPhone = str(fd, "phone");
  const phone = rawPhone ? normPhone(rawPhone) : null;
  if (rawPhone && (!phone || phone.length !== 10)) return fail("Telefonu 05xxxxxxxxx biçiminde yazın");
  const cur = str(fd, "current"), p1 = str(fd, "password"), p2 = str(fd, "passwordConfirm");
  const u = await db.user.findUniqueOrThrow({ where: { id: me.id } });
  let passwordHash: string | undefined;
  if (p1 || p2 || cur) {
    if (!(await bcrypt.compare(cur, u.passwordHash))) return fail("Mevcut şifre hatalı");
    if (p1.length < 8) return fail("Yeni şifre en az 8 karakter olmalı");
    if (p1 !== p2) return fail("Şifreler eşleşmiyor");
    passwordHash = await bcrypt.hash(p1, 10);
  }
  await db.user.update({ where: { id: me.id }, data: { name, phone, ...(passwordHash ? { passwordHash, sessionsValidAfter: sessionCutoff() } : {}) } });
  if (passwordHash && !me.impersonatorId) await setSession({ uid: me.id });
  const changes = [
    ...(u.name !== name ? [{ field: "name", label: "Ad", before: u.name, after: name }] : []),
    ...(u.phone !== phone ? [{ field: "phone", label: "Telefon", before: u.phone ?? "", after: phone ?? "" }] : []),
    ...(passwordHash ? [{ field: "password", label: "Şifre", before: "•••", after: "•••" }] : []),
  ];
  if (changes.length) await audit(me, "UPDATE", "User", { entityId: me.id, label: name, changes });
  return done("Kaydedildi.");
}
