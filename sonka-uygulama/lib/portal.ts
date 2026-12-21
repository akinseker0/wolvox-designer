// Müşteri portalı oturumu (17-musteri-portali-kilavuz.md): cep numarasıyla giriş, personel oturumundan ayrı çerez
import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { authKey } from "./session";
import { cookieSecure } from "./cookieSecure";

export const PORTAL_COOKIE = "sonka_portal";
const key = authKey;

export async function setPortal(phone: string) {
  const t = await new SignJWT({ kind: "portal", phone }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("24h").sign(key());
  (await cookies()).set(PORTAL_COOKIE, t, { httpOnly: true, sameSite: "lax", secure: await cookieSecure(), path: "/hesabim", maxAge: 86400 });
}
export async function getPortalPhone(): Promise<string | null> {
  const t = (await cookies()).get(PORTAL_COOKIE)?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, key());
    return payload.kind === "portal" && typeof payload.phone === "string" ? payload.phone : null;
  } catch { return null; }
}
export async function clearPortal() { (await cookies()).delete({ name: PORTAL_COOKIE, path: "/hesabim" }); }
