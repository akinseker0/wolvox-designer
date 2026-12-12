import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { sahaJobs } from "@/lib/saha";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await getUser();
  if (!me) return NextResponse.json({ error: "Oturum yok" }, { status: 401 });
  if (!can(me, "workorders.own") || !can(me, "staff.technician")) return NextResponse.json({ error: "Saha ekranı yalnız saha personeli içindir" }, { status: 403 });
  return NextResponse.json({ at: new Date().toISOString(), jobs: await sahaJobs(me.id) }, { headers: { "cache-control": "no-store" } });
}
