import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { sheetResponse } from "@/lib/csv";
import { partnerStockReport } from "@/lib/partnerStock";

/** Partner stoğu: depo / teknisyen başına alınan, verilen, işte kullanılan, elde duran ve borç; altında borç listesi */
export async function GET(req: Request) {
  const u = await getUser();
  if (!u || !can(u, "stock.export") || !can(u, "stock.viewAll", "stock.manage")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const pid = new URL(req.url).searchParams.get("partner") ?? "";
  const partner = await db.partner.findUnique({ where: { id: pid }, select: { id: true, name: true } });
  if (!partner) return NextResponse.json({ error: "Partner bulunamadı" }, { status: 404 });
  const { rows, debt } = await partnerStockReport(partner.id);
  const out: (string | number | null)[][] = rows.map((r) => [r.holder ? `${r.holder} (${r.warehouse})` : r.warehouse, r.product, r.received, r.given, r.used, r.onHand, r.debt || ""]);
  if (debt.length) {
    out.push(["", "", "", "", "", "", ""]);
    for (const d of debt) out.push(["BORÇ", d.product, "", "", "", "", d.quantity, d.jobs.map((j) => `#${j.orderNo}`).join(" ")]);
  }
  return sheetResponse("partner-stogu.csv", ["Depo / personel", "Ürün", "Alınan", "Verilen", "Serviste kullanılan", "Elde duran", "Borç", "Kullanıldığı servisler"], out);
}
