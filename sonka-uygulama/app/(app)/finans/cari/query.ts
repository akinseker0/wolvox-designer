// Cari bakiye listesi sorgusu: sayfa, Excel ve PDF aynı süzgeçleri kullanır.
import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { cariBalances } from "@/lib/cari-core";

export type CariListQuery = { tur?: string | null; q?: string | null; sifir?: string | null; yon?: string | null };

export function cariType(c: { isCustomer: boolean; isSupplier: boolean; isEmployee?: boolean }) {
  const t = [c.isCustomer ? "Müşteri" : null, c.isSupplier ? "Tedarikçi" : null, c.isEmployee ? "Personel" : null].filter(Boolean) as string[];
  return t.length ? t.join(", ") : "Müşteri";
}

export async function cariList(sp: CariListQuery) {
  const tur = sp.tur === "tedarikci" || sp.tur === "musteri" || sp.tur === "personel" ? sp.tur : "hepsi";
  const yon = sp.yon === "borclu" || sp.yon === "alacakli" ? sp.yon : "hepsi";
  const q = (sp.q ?? "").trim();
  const bal = await cariBalances(db);
  const ids = [...bal.keys()];
  const where: Prisma.CustomerWhereInput = {
    deletedAt: null,
    ...(sp.sifir ? {} : { id: { in: ids } }),
    ...(tur === "tedarikci" ? { isSupplier: true } : tur === "musteri" ? { isCustomer: true } : tur === "personel" ? { isEmployee: true } : {}),
    ...(q ? { name: { contains: q, mode: "insensitive" as const } } : {}),
  };
  const customers = await db.customer.findMany({
    where,
    select: { id: true, name: true, customerNo: true, phone: true, isCustomer: true, isSupplier: true, isEmployee: true, currency: true, dueDays: true, partner: { select: { name: true } } },
    take: 5000,
  });
  const rows = customers.map((c) => ({ c, b: bal.get(c.id) ?? { debit: 0, credit: 0, balance: 0, future: 0 } }))
    .filter((x) => sp.sifir || Math.abs(x.b.balance) >= 0.005 || Math.abs(x.b.future) >= 0.005)
    .filter((x) => (yon === "borclu" ? x.b.balance > 0.004 : yon === "alacakli" ? x.b.balance < -0.004 : true))
    .sort((a, b) => (yon === "alacakli" ? a.b.balance - b.b.balance : b.b.balance - a.b.balance));
  return { rows, tur, yon, q };
}
