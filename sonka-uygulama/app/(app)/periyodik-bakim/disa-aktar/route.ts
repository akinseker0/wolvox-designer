import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { sheetResponse } from "@/lib/csv";
import { d, showPhone } from "@/lib/format";
import { MAINT_RESULT, maintGroup, maintInclude, maintWhereExact } from "@/lib/maintQuery";

const STATUS: Record<string, string> = { OPEN: "Açık", CONVERTED: "Servise dönüştü", CANCELLED: "Kapatıldı" };

export async function GET(req: Request) {
  const u = await getUser();
  if (!u || !can(u, "maintenance.export")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const rows = await db.maintenanceReminder.findMany({ where: await maintWhereExact(sp), orderBy: { dueDate: "asc" }, take: 10000, include: maintInclude });
  return sheetResponse("periyodik-bakim.csv",
    ["Bakım tarihi", "Durum", "Müşteri no", "Ad soyad", "Telefon", "İl", "İlçe", "Müşteri grubu", "Açıklama", "Son görüşme", "Son yapılan işlem", "Son SMS"],
    rows.map((r) => {
      const a = r.address ?? r.customer.addresses[0];
      const last = r.customer.workOrders[0];
      return [d(r.dueDate), STATUS[r.status], r.customer.customerNo, r.customer.name, showPhone(r.customer.phone), a?.city, a?.district, maintGroup(r.customer), r.note,
        r.callNotes[0] ? `${MAINT_RESULT[r.callNotes[0].result]} ${r.callNotes[0].note ?? ""}`.trim() : "", last ? `${last.service.name} ${d(last.doneAt)}` : "", d(r.lastSmsAt)];
    }));
}
