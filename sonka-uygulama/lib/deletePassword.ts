// Firma veri silme şifresi: giriş şifresinden ayrı; toplu silme ister (yedekten içe aktarma 2026-12-22'den beri şifre istemez).
// Setting "security.deletePassword" içinde yalnız scrypt özeti saklanır.
import "server-only";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { db } from "./db";

const KEY = "security.deletePassword";
type Stored = { salt: string; hash: string; setAt: string; setBy: string };

const derive = (pw: string, salt: Buffer) => scryptSync(pw, salt, 32, { N: 1 << 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });

async function stored(): Promise<Stored | null> {
  const s = await db.setting.findUnique({ where: { key: KEY } });
  const v = s?.value as Partial<Stored> | null | undefined;
  return v && typeof v.salt === "string" && typeof v.hash === "string" ? (v as Stored) : null;
}

export async function deletePasswordInfo(): Promise<{ setAt: string; setBy: string } | null> {
  const s = await stored();
  return s ? { setAt: s.setAt, setBy: s.setBy } : null;
}

export async function checkDeletePassword(pw: string): Promise<boolean> {
  const s = await stored();
  if (!s || !pw) return false;
  const a = derive(pw, Buffer.from(s.salt, "base64")), b = Buffer.from(s.hash, "base64");
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function saveDeletePassword(pw: string, byName: string) {
  const salt = randomBytes(16);
  const value: Stored = { salt: salt.toString("base64"), hash: derive(pw, salt).toString("base64"), setAt: new Date().toISOString(), setBy: byName };
  await db.setting.upsert({ where: { key: KEY }, update: { value: value as Prisma.InputJsonValue }, create: { key: KEY, value: value as Prisma.InputJsonValue } });
}
