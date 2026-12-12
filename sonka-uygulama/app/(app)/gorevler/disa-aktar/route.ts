import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { sheetResponse } from "@/lib/csv";
import { dt, showPhone } from "@/lib/format";
import { tabWhere, taskBaseWhere, TASK_RESULT } from "@/lib/taskQuery";

const STATUS: Record<string, string> = { OPEN: "Açık", DONE: "Tamamlandı", CANCELLED: "Silindi" };
const SOURCE: Record<string, string> = { MANUAL: "Elle eklenen", MAINTENANCE: "Periyodik bakımdan", LEAD_APPOINTMENT: "Potansiyel müşteri randevusu" };

export async function GET(req: Request) {
  const u = await getUser();
  if (!u || !can(u, "tasks.export")) return NextResponse.json({ error: "Yetki yok" }, { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const rows = await db.task.findMany({
    // Ekrandaki sekmeyle aynı: durum yoksa "Yapılacaklar" (bugün + geciken açık görevler)
    where: { ...taskBaseWhere(u, sp), ...tabWhere(sp.durum ?? "") },
    orderBy: { dueAt: "asc" }, take: 5000,
    include: { customer: true, assignedTo: true, activities: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  return sheetResponse("gorevler.csv",
    ["Ne zaman", "Ne yapılacak", "Müşteri", "Telefon", "Kime", "Kaynak", "Durum", "Not", "Son görüşme", "Son görüşme notu"],
    rows.map((t) => [dt(t.dueAt), t.title, t.customer?.name, showPhone(t.customer?.phone), t.assignedTo.name, SOURCE[t.source], STATUS[t.status], t.note, t.activities[0]?.result ? TASK_RESULT[t.activities[0].result] ?? t.activities[0].result : "", t.activities[0]?.note ?? ""]));
}
