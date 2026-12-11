import "server-only";
import type { IntegrationSetting } from "@prisma/client";
import { db } from "./db";
import { INTEGRATIONS } from "./integrations";
import { decrypt, encrypt } from "./secret";

const secretKeys = (key: string) => INTEGRATIONS.find((i) => i.key === key)?.fields.filter((f) => f.secret).map((f) => f.k) ?? [];

/** Entegrasyon ayarı: gizli alanlar çözülmüş hâlde (yalnız sunucuda, sağlayıcıya istek atarken kullanılır). */
export function cfgPlain(key: string, config: unknown): Record<string, unknown> {
  const c = { ...((config ?? {}) as Record<string, unknown>) };
  for (const k of secretKeys(key)) if (typeof c[k] === "string") c[k] = decrypt(c[k] as string);
  return c;
}

/** Kaydetmeden önce gizli alanları şifreler (zaten şifreliyse dokunmaz). */
export function cfgSealed(key: string, config: Record<string, unknown>): Record<string, unknown> {
  const c = { ...config };
  for (const k of secretKeys(key)) if (typeof c[k] === "string" && c[k]) c[k] = encrypt(c[k] as string);
  return c;
}

export async function integration(key: string): Promise<(IntegrationSetting & { cfg: Record<string, unknown> }) | null> {
  const s = await db.integrationSetting.findUnique({ where: { key } });
  return s ? { ...s, cfg: cfgPlain(key, s.config) } : null;
}
