// İmzalı oturum çerezi (JWT, HS256). Edge (middleware) ve Node tarafında ortak.
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "sonka_session";
export type SessionData = { uid: string; imp?: string; iat?: number }; // imp = taklit eden yöneticinin id'si; iat = açılış (sn)

// .env.example'daki örnek değerler: kopyalanıp değiştirilmeden bırakılırsa herkes oturum çerezi üretebilir.
const PLACEHOLDERS = ["degistir-bunu-en-az-32-karakter-rastgele-deger"];

/** AUTH_SECRET'i doğrular: en az 32 karakter ve örnek değer değil. Oturum, portal ve ikinci adım çerezleri bununla imzalanır. */
export function authKey(): Uint8Array {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET en az 32 karakter olmalı (.env)");
  if (PLACEHOLDERS.includes(s) || /^degistir/i.test(s)) throw new Error("AUTH_SECRET örnek değerinde bırakılmış; .env'e rastgele bir değer yazın (openssl rand -base64 48)");
  return new TextEncoder().encode(s);
}
const key = authKey;

export async function signSession(data: SessionData): Promise<string> {
  return new SignJWT({ uid: data.uid, ...(data.imp ? { imp: data.imp } : {}) })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(key());
}

export async function readSession(token: string | undefined): Promise<SessionData | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (typeof payload.uid !== "string") return null;
    return { uid: payload.uid, imp: typeof payload.imp === "string" ? payload.imp : undefined, iat: typeof payload.iat === "number" ? payload.iat : undefined };
  } catch {
    return null;
  }
}
