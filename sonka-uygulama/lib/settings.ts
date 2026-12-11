import "server-only";
import { db } from "./db";

export async function getSetting<T = unknown>(key: string, fallback: T): Promise<T> {
  const s = await db.setting.findUnique({ where: { key } });
  return (s?.value as T) ?? fallback;
}
export async function getSettings(keys: string[]): Promise<Record<string, unknown>> {
  const rows = await db.setting.findMany({ where: { key: { in: keys } } });
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}
export async function setSetting(key: string, value: unknown) {
  await db.setting.upsert({ where: { key }, update: { value: value as never }, create: { key, value: value as never } });
}
