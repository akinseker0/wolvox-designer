import type { Prisma } from "@prisma/client";
import { phoneQuery } from "./format";
import { groupWhere } from "./customerGroups";

// grup: partner ayrımı (partner modülü). mgrup: müşteri grubu tanımı (Wolvox cari grubu), ok1-3: özel kodlar (tam eşleşme, "-" = boş olanlar)
export type CustomerFilter = { q?: string; il?: string; ilce?: string; grup?: string; mgrup?: string; ok1?: string; ok2?: string; ok3?: string };

export function customerWhere(f: CustomerFilter): Prisma.CustomerWhereInput {
  const and: Prisma.CustomerWhereInput[] = [{ deletedAt: null }];
  const q = f.q?.trim();
  if (q) {
    const ph = phoneQuery(q);
    const asNum = /^\d+$/.test(q) ? Number(q) : null;
    and.push({
      OR: [
        { name: { contains: q } },
        { companyTitle: { contains: q } },
        ...(ph && ph.length >= 3 ? [{ phone: { contains: ph } }, { phone2: { contains: ph } }] : []),
        ...(asNum && asNum < 2147483647 ? [{ customerNo: asNum }] : []),
        { addresses: { some: { OR: [
          { district: { contains: q } }, { neighborhood: { contains: q } },
          { street: { contains: q } }, { avenue: { contains: q } },
        ] } } },
      ],
    });
  }
  if (f.il || f.ilce) and.push({ addresses: { some: { isPrimary: true, ...(f.il ? { city: f.il } : {}), ...(f.ilce ? { district: f.ilce } : {}) } } });
  if (f.grup === "SELF") and.push({ partnerId: null });
  else if (f.grup) and.push({ partnerId: f.grup });
  if (f.mgrup === "-") and.push({ groupId: null, midGroupId: null, subGroupId: null });
  else if (f.mgrup) and.push(groupWhere(f.mgrup));
  for (const [k, field] of [["ok1", "specialCode1"], ["ok2", "specialCode2"], ["ok3", "specialCode3"]] as const) {
    const v = f[k]?.trim();
    if (v === "-") and.push({ [field]: null });
    else if (v) and.push({ [field]: { equals: v } });
  }
  return { AND: and };
}
