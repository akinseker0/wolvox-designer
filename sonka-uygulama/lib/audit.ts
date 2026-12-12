import "server-only";
import { headers } from "next/headers";
import type { AuditAction, Prisma } from "@prisma/client";
import { db } from "./db";
import { pickClientIp } from "./rateLimit";
import type { CurrentUser } from "./auth";

export type Change = { field: string; label?: string; before: unknown; after: unknown };

/** İşlem geçmişi (yalnız ekleme). 16-ayarlar.md: kim, ne zaman, hangi kayıt, önce/sonra. */
export async function audit(
  user: CurrentUser | null,
  action: AuditAction,
  entityType: string,
  opts: { entityId?: string | null; label?: string | null; customerId?: string | null; changes?: Change[]; count?: number; isSystem?: boolean } = {},
) {
  let ip: string | null = null, ua: string | null = null, path: string | null = null;
  try {
    const h = await headers();
    const x = pickClientIp(h.get("x-forwarded-for"), h.get("x-real-ip"));
    ip = x === "?" ? null : x.slice(0, 64);
    ua = h.get("user-agent");
    const ref = h.get("referer");
    path = ref ? new URL(ref).pathname : null;
  } catch { /* istek dışı (seed, cron) */ }
  await db.auditLog.create({
    data: {
      userId: user?.id ?? null, userRole: user?.roleName ?? null, isSystem: opts.isSystem ?? !user,
      action, entityType, entityId: opts.entityId ?? null, entityLabel: opts.label ?? null,
      customerId: opts.customerId ?? null, count: opts.count ?? null,
      changes: (opts.changes ?? undefined) as Prisma.InputJsonValue | undefined, ip, userAgent: ua, path,
    },
  });
}

/** İki nesnenin farkını (yalnız verilen alanlarda) Önce/Sonra satırlarına çevirir. */
export function diff(before: Record<string, unknown>, after: Record<string, unknown>, labels: Record<string, string> = {}): Change[] {
  const out: Change[] = [];
  for (const k of Object.keys(after)) {
    const a = norm(before[k]), b = norm(after[k]);
    if (a !== b) out.push({ field: k, label: labels[k], before: a, after: b });
  }
  return out;
}
function norm(v: unknown): string | null {
  if (v == null || v === "") return null;
  if (v instanceof Date) return v.toISOString();
  return String(v);
}
