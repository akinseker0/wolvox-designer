import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { customerWhere } from "./customerQuery";
import { FEATURES } from "./features";

export type BulkSmsFilter = { grup?: string; il?: string; ilce?: string; mgrup?: string; ok1?: string; ok2?: string; ok3?: string };
export const BULK_SMS_MAX = 5000;

/** [MÜŞTERİ 2026-12-25] "SMS gönder" toplu / tüm müşteriler: ekrandaki liste ile gönderilen aynı olsun diye tek yerde.
 *  Numara başına bir kişi; cep telefonu olmayan ve tekrar eden numara nedeniyle ayrı listelenir. */
export async function bulkSmsTargets(mode: "BULK" | "ALL", f: BulkSmsFilter) {
  const where: Prisma.CustomerWhereInput = {
    deletedAt: null,
    ...(mode === "BULK" ? {
      ...(FEATURES.partner ? { partnerId: f.grup && f.grup !== "COMPANY" ? f.grup : null } : {}),
      ...(f.il || f.ilce ? { addresses: { some: { deletedAt: null, ...(f.il ? { city: f.il } : {}), ...(f.ilce ? { district: f.ilce } : {}) } } } : {}),
      AND: [customerWhere({ mgrup: f.mgrup, ok1: f.ok1, ok2: f.ok2, ok3: f.ok3 })],
    } : {}),
  };
  const rows = await db.customer.findMany({ where, select: { id: true, name: true, phone: true }, orderBy: { name: "asc" }, take: BULK_SMS_MAX + 1 });
  const seen = new Set<string>();
  const targets: { id: string; name: string; phone: string }[] = [];
  const skipped: { name: string; phone: string; reason: string }[] = [];
  for (const r of rows.slice(0, BULK_SMS_MAX)) {
    const p = r.phone ?? "";
    if (!/^5\d{9}$/.test(p)) skipped.push({ name: r.name, phone: p, reason: "cep telefonu yok" });
    else if (seen.has(p)) skipped.push({ name: r.name, phone: p, reason: "aynı numara listede var" });
    else { seen.add(p); targets.push({ id: r.id, name: r.name, phone: p }); }
  }
  return { targets, skipped, tooMany: rows.length > BULK_SMS_MAX };
}
