import type { Prisma } from "@prisma/client";
import { phoneQuery } from "./format";

export type CustomerFilter = { q?: string; ilce?: string; grup?: string; tur?: string };

export function customerWhere(f: CustomerFilter): Prisma.CustomerWhereInput {
  const and: Prisma.CustomerWhereInput[] = [{ deletedAt: null }];
  const q = f.q?.trim();
  if (q) {
    const ph = phoneQuery(q);
    const asNum = /^\d+$/.test(q) ? Number(q) : null;
    and.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { companyTitle: { contains: q, mode: "insensitive" } },
        ...(ph && ph.length >= 3 ? [{ phone: { contains: ph } }, { phone2: { contains: ph } }] : []),
        ...(asNum && asNum < 2147483647 ? [{ customerNo: asNum }] : []),
        { addresses: { some: { OR: [
          { district: { contains: q, mode: "insensitive" } }, { neighborhood: { contains: q, mode: "insensitive" } },
          { street: { contains: q, mode: "insensitive" } }, { avenue: { contains: q, mode: "insensitive" } },
        ] } } },
      ],
    });
  }
  if (f.ilce) and.push({ addresses: { some: { district: f.ilce, isPrimary: true } } });
  if (f.grup === "SELF") and.push({ partnerId: null });
  else if (f.grup) and.push({ partnerId: f.grup });
  if (f.tur === "B") and.push({ isCompany: false });
  if (f.tur === "K") and.push({ isCompany: true });
  return { AND: and };
}
