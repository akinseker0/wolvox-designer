import "server-only";
import { permOff } from "./features";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { ALL_PERMS, effectivePerms } from "./perms";
import { SESSION_COOKIE, readSession, signSession, type SessionData } from "./session";
import { cookieSecure } from "./cookieSecure";

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  roleId: string;
  roleCode: string;
  roleName: string;
  branchId: string | null;
  branchName: string | null;
  partnerId: string | null;
  uiSkin: string;
  perms: Set<string>;
  isSuper: boolean;
  impersonatorId?: string;
  impersonatorName?: string;
};

export const getUser = cache(async (): Promise<CurrentUser | null> => {
  const jar = await cookies();
  const s = await readSession(jar.get(SESSION_COOKIE)?.value);
  if (!s) return null;
  const u = await db.user.findUnique({
    where: { id: s.uid },
    include: { role: { include: { permissions: true } }, branch: true, permOverrides: true },
  });
  if (!u || !u.isActive) return null;
  // Şifre değiştiyse eski oturumlar (başka cihazlar) kapanır
  if (u.sessionsValidAfter && (s.iat ?? 0) * 1000 < +u.sessionsValidAfter) return null;
  const isSuper = u.role.code === "SUPERADMIN";
  // Süperadmin her yetkiye sahiptir; kişiye özel alınan yetki ona uygulanmaz (kendini kilitleyemez)
  const perms = isSuper ? new Set<string>(ALL_PERMS) : effectivePerms(u.role.permissions.map((p) => p.permission), u.permOverrides);
  let impersonatorName: string | undefined;
  if (s.imp) impersonatorName = (await db.user.findUnique({ where: { id: s.imp }, select: { name: true } }))?.name;
  return {
    id: u.id, name: u.name, email: u.email, roleId: u.roleId, roleCode: u.role.code, roleName: u.role.name,
    branchId: u.branchId, branchName: u.branch?.name ?? null, partnerId: u.partnerId, uiSkin: u.uiSkin,
    perms, isSuper, impersonatorId: s.imp, impersonatorName,
  };
});

/** [MÜŞTERİ 2026-12-25] Ücret, tutar, tahsilat, kalan, prim ve hakediş görür mü ("teknisyen para görmez"); sunucuda da bununla süzülür. */
export const seesMoney = (u: CurrentUser | null) => can(u, "prices.view");

export function can(u: CurrentUser | null, ...anyOf: string[]): boolean {
  if (!u) return false;
  // Kapalı modülün yetkisi (lib/features.ts) süperadmin dahil kimseye açılmaz
  const live = anyOf.filter((p) => !permOff(p));
  if (anyOf.length && !live.length) return false;
  if (u.isSuper) return true;
  return live.some((p) => u.perms.has(p));
}

export async function requireUser(): Promise<CurrentUser> {
  const u = await getUser();
  if (!u) redirect("/login");
  return u;
}

/** [MÜŞTERİ 2026-12-18] Yetki ayarları (roller, kişiye özel yetkiler) yalnız yöneticiye (Süperadmin) görünür ve değişir. */
export async function requireSuper(): Promise<CurrentUser> {
  const u = await requireUser();
  if (!u.isSuper) redirect("/yetkisiz");
  return u;
}

/** Sayfa/işlem koruması: yetkilerden biri yoksa yetkisiz sayfasına gönderir. */
export async function requirePerm(...anyOf: string[]): Promise<CurrentUser> {
  const u = await requireUser();
  if (!can(u, ...anyOf)) redirect("/yetkisiz");
  return u;
}

export async function setSession(data: SessionData) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, await signSession(data), {
    httpOnly: true, sameSite: "lax", secure: await cookieSecure(), path: "/", maxAge: 60 * 60 * 12,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

/** Şifre değişiminde: diğer cihazlardaki oturumları kapatma anı (saniyeye yuvarlı, yeni oturum geçerli kalsın). */
export const sessionCutoff = () => new Date(Math.floor(Date.now() / 1000) * 1000);
