import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";

// Teknisyenin telefonundan gelen konum (uygulama açıkken dakikada bir, hareketliyken daha sık).
export async function POST(req: Request) {
  const me = await getUser();
  if (!me) return NextResponse.json({ error: "Oturum yok" }, { status: 401 });
  if (me.isSuper || !can(me, "staff.technician") || me.impersonatorId) return NextResponse.json({ ok: false, skipped: true });
  const b = await req.json().catch(() => null) as { lat?: unknown; lng?: unknown; accuracy?: unknown; speed?: unknown } | null;
  const lat = Number(b?.lat), lng = Number(b?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return NextResponse.json({ error: "Konum geçersiz" }, { status: 422 });
  const opt = (v: unknown) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
  // Çok sık gelen konumu yazma (15 sn)
  const last = await db.locationPing.findFirst({ where: { userId: me.id }, orderBy: { createdAt: "desc" }, select: { createdAt: true } });
  if (last && Date.now() - last.createdAt.getTime() < 15_000) return NextResponse.json({ ok: true, throttled: true });
  await db.locationPing.create({ data: { userId: me.id, lat, lng, accuracy: opt(b?.accuracy), speed: opt(b?.speed) } });
  return NextResponse.json({ ok: true });
}
