import { NextResponse } from "next/server";
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { UserError } from "@/lib/action";
import { finishWork } from "@/lib/finishWork";

/**
 * Saha ekranının kuyruğundan gelen "İşi bitir". Bağlantı koptuğu için aynı kayıt ikinci kez gelebilir:
 * iş zaten bu teknisyen tarafından kapatılmışsa başarılı sayılır (çift tahsilat yazılmaz).
 */
export async function POST(req: Request) {
  const me = await getUser();
  if (!me) return NextResponse.json({ error: "Oturum kapanmış; uygulamaya yeniden giriş yapın" }, { status: 401 });
  if (!can(me, "workorders.own") || !can(me, "staff.technician")) return NextResponse.json({ error: "Saha ekranı yalnız saha personeli içindir" }, { status: 403 });
  const fd = await req.formData().catch(() => null);
  if (!fd) return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
  const id = String(fd.get("id") ?? "");
  const wo = await db.workOrder.findUnique({ where: { id }, select: { status: true, technicianId: true, orderNo: true } });
  if (wo && wo.technicianId === me.id && ["DONE", "COMPLETED"].includes(wo.status)) return NextResponse.json({ ok: true, already: true, orderNo: wo.orderNo });
  try {
    const r = await finishWork(me, fd);
    return NextResponse.json({ ok: true, orderNo: r.orderNo });
  } catch (e) {
    if (e instanceof UserError) return NextResponse.json({ error: e.message }, { status: 422 });
    console.error(e);
    return NextResponse.json({ error: "Sunucu hatası; tekrar denenecek" }, { status: 500 });
  }
}
