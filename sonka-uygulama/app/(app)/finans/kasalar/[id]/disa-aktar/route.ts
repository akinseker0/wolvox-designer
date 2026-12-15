import { can, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { cashStatement } from "@/lib/cash-export";

export const runtime = "nodejs";

/** Kasa hareketleri Excel / PDF */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser();
  const box = await db.cashbox.findUnique({ where: { id: (await params).id } });
  if (!box) return new Response("Kasa bulunamadı", { status: 404 });
  const own = box.type === "TECHNICIAN" && box.technicianId === u.id && can(u, "finance.ownCash");
  if (!can(u, "finance.allCash") && !own) return new Response("Yetkiniz yok", { status: 403 });
  return cashStatement(req, { cashboxId: box.id }, box.name, "TRY", "kasa-ekstre");
}
