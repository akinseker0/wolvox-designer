// İmzalı oturum çerezi (JWT, HS256). Edge (middleware) ve Node tarafında ortak.
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "sonka_session";
export type SessionData = { uid: string; imp?: string }; // imp = taklit eden yöneticinin id'si

function key() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET en az 32 karakter olmalı (.env)");
  return new TextEncoder().encode(s);
}

export async function signSession(data: SessionData): Promise<string> {
  return new SignJWT(data as unknown as Record<string, unknown>)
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
    return { uid: payload.uid, imp: typeof payload.imp === "string" ? payload.imp : undefined };
  } catch {
    return null;
  }
}
