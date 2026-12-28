import type { PrismaClient } from "@prisma/client";
import { PRESET_ROLES, ROLE_DEFAULTS } from "./perms";

/** [MÜŞTERİ 2026-12-28] Muhasebeci ve Patron hazır rolleri: yoksa açılır, varsa (ve yetkileri değiştirildiyse) dokunulmaz.
 *  Kurulumda (seed) ve demo her açılışta çalışır; mevcut rollerin ve kişilerin yetkileri değişmez. */
export async function ensurePresetRoles(db: PrismaClient) {
  for (const p of PRESET_ROLES) {
    if (await db.role.findUnique({ where: { code: p.code } })) continue;
    await db.role.create({ data: { code: p.code, name: p.name, description: p.description, isSystem: false, isDefault: true, permissions: { create: ROLE_DEFAULTS[p.code].map((permission) => ({ permission })) } } });
  }
}
