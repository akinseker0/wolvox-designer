import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { offlineSnapshot } from "@/lib/offlineData";

export const dynamic = "force-dynamic";

/** İnternetsiz çalışma için telefona kaydedilen veri (müşteriler, ürünler, fiyatlar, stok, kasalar). */
export async function GET() {
  const me = await getUser();
  if (!me) return NextResponse.json({ error: "Oturum yok" }, { status: 401 });
  if (me.impersonatorId) return NextResponse.json({ error: "Başka kullanıcı olarak görüntülerken internetsiz veri alınmaz" }, { status: 403 });
  return NextResponse.json(await offlineSnapshot(me), { headers: { "cache-control": "no-store, private" } });
}
