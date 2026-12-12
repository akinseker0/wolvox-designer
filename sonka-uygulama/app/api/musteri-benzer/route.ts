// Yeni müşteri / düzenle formunda anlık mükerrer uyarısı (01 satır 5): kırmızı = aynı telefon başka müşteride, sarı = aynı ad.
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { normPhone, showPhone } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const u = await getUser();
  if (!u || !can(u, "customers.edit")) return Response.json({ error: "Yetkisiz" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const phones = [sp.get("phone"), sp.get("phone2")].map((p) => normPhone((p ?? "").slice(0, 20))).filter((p): p is string => !!p && p.length >= 10);
  const name = (sp.get("name") ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
  const except = sp.get("except") || undefined;
  const base = { deletedAt: null, ...(except ? { id: { not: except } } : {}) };
  const sel = { id: true, name: true, customerNo: true, phone: true } as const;
  const [byPhone, byName] = await Promise.all([
    phones.length ? db.customer.findMany({ where: { ...base, OR: phones.flatMap((p) => [{ phone: p }, { phone2: p }]) }, select: sel, take: 5 }) : Promise.resolve([]),
    name.length >= 3 ? db.customer.findMany({ where: { ...base, name: { equals: name, mode: "insensitive" } }, select: sel, take: 5 }) : Promise.resolve([]),
  ]);
  const out = (c: { id: string; name: string; customerNo: number | null; phone: string | null }) => ({ id: c.id, name: c.name, no: c.customerNo, phone: showPhone(c.phone) });
  return Response.json({ phone: byPhone.map(out), name: byName.filter((c) => !byPhone.some((p) => p.id === c.id)).map(out) });
}
