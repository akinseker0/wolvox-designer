import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { runOfflineOp } from "@/lib/offline";

export const dynamic = "force-dynamic";

const CODE = { done: 200, failed: 422, wait: 409, busy: 409, auth: 401 } as const;

/**
 * Telefonda internetsiz yapılıp sıraya alınan bir işlem. Gövde JSON: { clientId, kind, fields, doneAt }.
 * Aynı clientId tekrar gelirse ilk sonuç döner (çift kayıt yazılmaz). Ayrıntı: lib/offline.ts
 */
export async function POST(req: Request) {
  const me = await getUser();
  if (!me) return NextResponse.json({ status: "auth", message: "Oturum kapanmış; yeniden giriş yapın" }, { status: 401 });
  if (me.impersonatorId) return NextResponse.json({ status: "failed", message: "Başka kullanıcı olarak görüntülerken gönderilmez" }, { status: 403 });
  const body = await req.json().catch(() => null) as { clientId?: unknown; kind?: unknown; fields?: unknown; doneAt?: unknown } | null;
  if (!body || typeof body.clientId !== "string" || typeof body.kind !== "string" || !body.fields || typeof body.fields !== "object") {
    return NextResponse.json({ status: "failed", message: "Geçersiz istek" }, { status: 400 });
  }
  try {
    const r = await runOfflineOp(me, { clientId: body.clientId, kind: body.kind, fields: body.fields as Record<string, string>, doneAt: typeof body.doneAt === "string" ? body.doneAt : null });
    return NextResponse.json(r, { status: CODE[r.status] });
  } catch {
    return NextResponse.json({ status: "retry", message: "Sunucu hatası; tekrar denenecek" }, { status: 500 });
  }
}
