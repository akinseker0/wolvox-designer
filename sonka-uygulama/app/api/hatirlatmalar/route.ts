import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";

// Açık sayfanın dakikada bir sorduğu, zamanı gelmiş hatırlatmalar (yalnız oturumdaki kişinin).
export async function GET() {
  const me = await getUser();
  if (!me) return NextResponse.json({ error: "Oturum yok" }, { status: 401 });
  if (!can(me, "tasks.own", "tasks.all") || me.impersonatorId) return NextResponse.json({ items: [] });
  const rows = await db.reminder.findMany({
    where: { userId: me.id, status: "OPEN", remindAt: { lte: new Date() } },
    orderBy: { remindAt: "asc" }, take: 10,
    select: { id: true, title: true, note: true, remindAt: true, customerId: true },
  });
  return NextResponse.json({ items: rows }, { headers: { "cache-control": "no-store" } });
}
