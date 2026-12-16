import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { customerWhere } from "@/lib/customerQuery";
import { sheetResponse } from "@/lib/csv";
import { d, showPhone } from "@/lib/format";
import { FEATURES } from "@/lib/features";

export async function GET(req: Request) {
  const u = await getUser();
  if (!can(u, "customers.export")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const rows = await db.customer.findMany({
    where: customerWhere({ q: sp.get("q") ?? "", ilce: sp.get("ilce") ?? "", grup: sp.get("grup") ?? "", tur: sp.get("tur") ?? "" }),
    include: { partner: true, addresses: { where: { isPrimary: true }, take: 1 } }, orderBy: { customerNo: "asc" },
  });
  return sheetResponse("musteriler.csv",
    ["Müşteri no", "Ad soyad / unvan", "Tür", "Telefon", "Telefon 2", "E-posta", "İl", "İlçe", "Mahalle", ...(FEATURES.partner ? ["Müşteri grubu"] : []), "Vergi dairesi", "Vergi no", "Kayıt tarihi"],
    rows.map((c) => [c.customerNo, c.name, c.isCompany ? "Kurumsal" : "Bireysel", showPhone(c.phone), showPhone(c.phone2), c.email, c.addresses[0]?.city, c.addresses[0]?.district, c.addresses[0]?.neighborhood, ...(FEATURES.partner ? [c.partner?.name ?? "Kendi firma"] : []), c.taxOffice, c.taxNumber, d(c.createdAt)]));
}
