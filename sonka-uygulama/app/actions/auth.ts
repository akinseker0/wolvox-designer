"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { clearSession, getUser, requirePerm, setSession, requireUser } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { normPhone, str } from "@/lib/format";
import { done, fail } from "@/lib/action";
import type { UiSkin } from "@prisma/client";

export async function login(fd: FormData) {
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  const next = str(fd, "next") || "/";
  const u = await db.user.findUnique({ where: { email }, include: { role: true } });
  const ok = u && u.isActive && (await bcrypt.compare(password, u.passwordHash));
  if (!ok) {
    await db.auditLog.create({ data: { action: "LOGIN_FAILED", entityType: "User", entityLabel: email, isSystem: false } });
    redirect(`/login?hata=${encodeURIComponent("E-posta veya şifre hatalı")}`);
  }
  // Sonka'da kullanıcı başına SMS kodu / TOTP açılabiliyor (16-ayarlar.md). Kopyada SMS sağlayıcısı bağlı
  // olmadığından ikinci adım henüz uygulanmadı; ayar kaydediliyor ama girişte sorulmuyor.
  await setSession({ uid: u!.id });
  await db.auditLog.create({ data: { action: "LOGIN", entityType: "User", entityId: u!.id, entityLabel: u!.name, userId: u!.id, userRole: u!.role.name } });
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}

export async function logout() {
  const u = await getUser();
  if (u) await audit(u, "LOGOUT", "User", { entityId: u.id, label: u.name });
  await clearSession();
  redirect("/login");
}

/** Yönetici başka kullanıcı gibi görüntüler (users.manage). Süperadmin taklit edilemez. */
export async function impersonateUser(fd: FormData) {
  const me = await requirePerm("users.manage");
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
  await db.user.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(p1, 10) } });
  await audit(me, "UPDATE", "User", { entityId: me.id, label: me.name, changes: [{ field: "password", label: "Şifre", before: "•••", after: "•••" }] });
  return done("Şifre değiştirildi");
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
  await db.user.update({ where: { id: me.id }, data: { name, phone, ...(passwordHash ? { passwordHash } : {}) } });
  const changes = [
    ...(u.name !== name ? [{ field: "name", label: "Ad", before: u.name, after: name }] : []),
    ...(u.phone !== phone ? [{ field: "phone", label: "Telefon", before: u.phone ?? "", after: phone ?? "" }] : []),
    ...(passwordHash ? [{ field: "password", label: "Şifre", before: "•••", after: "•••" }] : []),
  ];
  if (changes.length) await audit(me, "UPDATE", "User", { entityId: me.id, label: name, changes });
  return done("Kaydedildi.");
}
