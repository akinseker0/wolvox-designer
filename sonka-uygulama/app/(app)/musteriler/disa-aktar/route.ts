import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { customerWhere } from "@/lib/customerQuery";
import { sheetResponse } from "@/lib/csv";
import { d, showPhone } from "@/lib/format";
import { FEATURES } from "@/lib/features";
import { loadGroupOptions, groupPathOf } from "@/lib/customerGroups";

export async function GET(req: Request) {
  const u = await getUser();
  if (!can(u, "customers.export")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const rows = await db.customer.findMany({
    where: customerWhere({ q: sp.get("q") ?? "", ilce: sp.get("ilce") ?? "", grup: sp.get("grup") ?? "", tur: sp.get("tur") ?? "", mgrup: sp.get("mgrup") ?? "", ok1: sp.get("ok1") ?? "", ok2: sp.get("ok2") ?? "", ok3: sp.get("ok3") ?? "" }),
    include: { partner: true, addresses: { where: { isPrimary: true }, take: 1 } }, orderBy: { customerNo: "asc" },
  });
  const groups = await loadGroupOptions(db);
  return sheetResponse("musteriler.csv",
    ["Müşteri no", "Ad soyad / unvan", "Tür", "Telefon", "Telefon 2", "E-posta", "İl", "İlçe", "Mahalle", ...(FEATURES.partner ? ["Müşteri grubu"] : []), "Grup", "Özel kod 1", "Özel kod 2", "Özel kod 3", "Vergi dairesi", "Vergi no", "Kayıt tarihi"],
    rows.map((c) => [c.customerNo, c.name, c.isCompany ? "Kurumsal" : "Bireysel", showPhone(c.phone), showPhone(c.phone2), c.email, c.addresses[0]?.city, c.addresses[0]?.district, c.addresses[0]?.neighborhood, ...(FEATURES.partner ? [c.partner?.name ?? "Kendi firma"] : []), groupPathOf(c, groups), c.specialCode1, c.specialCode2, c.specialCode3, c.taxOffice, c.taxNumber, d(c.createdAt)]));
}
