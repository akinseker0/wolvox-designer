// Arayan müşteri penceresi: son 2 dakikada çalan/açılan gelen aramalar.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getUser, can } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const u = await getUser();
  if (!u || !(can(u, "pbx.recordings") || can(u, "pbx.clickToCall"))) return NextResponse.json({ calls: [] }, { status: 403 });
  const calls = await db.call.findMany({
    where: { direction: "IN", liveState: { not: null }, liveAt: { gte: new Date(Date.now() - 120_000) } },
    orderBy: { liveAt: "desc" }, take: 3,
    select: { id: true, fromNumber: true, liveState: true, customer: { select: { id: true, name: true } } },
  });
  return NextResponse.json({ calls });
}
