import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { bildirimler, okunanlar } from "@/lib/bildirim";

// Sağ üstteki bildirim zilinin listesi (yalnız oturumdaki kişinin yetkili olduğu kayıtlardan).
export async function GET() {
  const me = await getUser();
  if (!me) return NextResponse.json({ error: "Oturum yok" }, { status: 401 });
  const [items, seen] = await Promise.all([bildirimler(me), okunanlar(me.id)]);
  const s = new Set(seen);
  return NextResponse.json({ items: items.map((i) => ({ ...i, unread: !s.has(i.key) })) }, { headers: { "cache-control": "no-store" } });
}
