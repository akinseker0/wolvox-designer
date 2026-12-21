import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { authKey } from "./session";
import { createHash, timingSafeEqual } from "node:crypto";
import * as OTPAuth from "otpauth";
import { decrypt, encrypt } from "./secret";
import { db } from "./db";
import { cookieSecure } from "./cookieSecure";

// Girişte ikinci adım: şifre doğruysa kısa ömürlü "bekleyen giriş" çerezi verilir, oturum ancak kod doğrulanınca açılır.
export const PENDING_COOKIE = "sonka_2fa";
const key = authKey;

export async function setPending(uid: string, next: string) {
  const t = await new SignJWT({ p: uid, next }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("10m").sign(key());
  (await cookies()).set(PENDING_COOKIE, t, { httpOnly: true, sameSite: "lax", secure: await cookieSecure(), path: "/login", maxAge: 600 });
}
export async function getPending(): Promise<{ uid: string; next: string } | null> {
  const t = (await cookies()).get(PENDING_COOKIE)?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, key());
    return typeof payload.p === "string" ? { uid: payload.p, next: typeof payload.next === "string" ? payload.next : "/" } : null;
  } catch { return null; }
}
export async function clearPending() { (await cookies()).delete({ name: PENDING_COOKIE, path: "/login" }); }

export function totpFor(secretB32: string, label: string, issuer: string) {
  return new OTPAuth.TOTP({ issuer, label, algorithm: "SHA1", digits: 6, period: 30, secret: OTPAuth.Secret.fromBase32(secretB32) });
}
export const newTotpSecret = () => new OTPAuth.Secret({ size: 20 }).base32;

/** Doğru kodsa kullanılan zaman adımını döner (tekrar kullanımı engellemek için), yanlışsa null. */
export function checkTotp(encSecret: string, token: string, lastStep: number | null): number | null {
  const code = token.replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return null;
  const t = totpFor(decrypt(encSecret), "x", "x");
  const delta = t.validate({ token: code, window: 1 });
  if (delta == null) return null;
  const step = Math.floor(Date.now() / 1000 / 30) + delta;
  if (lastStep != null && step <= lastStep) return null;
  return step;
}

export const loginCodeHash = (uid: string, code: string) => createHash("sha256").update(`${process.env.AUTH_SECRET ?? ""}|login|${uid}|${code}`).digest("hex");
export const sameHex = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** İlk girişte doğrulama uygulaması anahtarı üretir; eşlenmişse null döner. */
export async function ensureTotpSecret(uid: string): Promise<string | null> {
  const u = await db.user.findUniqueOrThrow({ where: { id: uid } });
  if (u.totpSecret && u.totpConfirmed) return null;
  if (u.totpSecret) return decrypt(u.totpSecret);
  const s = newTotpSecret();
  await db.user.update({ where: { id: uid }, data: { totpSecret: encrypt(s), totpConfirmed: false, totpLastStep: null } });
  return s;
}
