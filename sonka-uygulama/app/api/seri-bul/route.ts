// [MÜŞTERİ 2026-12-25] "Seri / lot bul": çıkış belgelerinde (satış, irsaliye, fatura, servis, proje, stok çıkışı / transferi)
// ürünün stokta duran seri ya da lot numaraları listelenir, yazmak yerine seçilir. Giriş belgelerinde numara yine yazılır.
import { getUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PICK_PERMS } from "@/lib/pick-perms";

export const dynamic = "force-dynamic";
const PAGE = 50;

export async function GET(req: Request) {
  const u = await getUser();
  if (!u) return Response.json({ error: "Oturum yok" }, { status: 401 });
  if (!PICK_PERMS.product.some((p) => can(u, p))) return Response.json({ error: "Yetki yok" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const g = (k: string) => (sp.get(k) ?? "").trim().slice(0, 80);
  const productId = g("urun"), warehouseId = g("depo"), q = g("q");
  if (!productId) return Response.json({ error: "Önce ürünü seçin" }, { status: 400 });
  const product = await db.product.findUnique({ where: { id: productId }, select: { name: true, trackMode: true } });
  if (!product?.trackMode) return Response.json({ error: "Bu ürün seri / lot ile izlenmiyor" }, { status: 400 });
  const sums = await db.stockSerialMove.groupBy({
    by: ["serialId", "warehouseId"],
    where: { serial: { productId, ...(q ? { code: { contains: q } } : {}) }, ...(warehouseId ? { warehouseId } : {}) },
    _sum: { quantity: true },
  });
  const pos = sums.map((s) => ({ serialId: s.serialId, warehouseId: s.warehouseId, qty: Number(s._sum.quantity ?? 0) })).filter((s) => s.qty > 0.0001);
  const [serials, whs] = await Promise.all([
    db.stockSerial.findMany({ where: { id: { in: [...new Set(pos.map((p) => p.serialId))] } }, select: { id: true, code: true, kind: true, expiry: true } }),
    db.warehouse.findMany({ where: { id: { in: [...new Set(pos.map((p) => p.warehouseId))] } }, select: { id: true, name: true } }),
  ]);
  const sm = new Map(serials.map((s) => [s.id, s])), wm = new Map(whs.map((w) => [w.id, w.name]));
  const dir = g("yon") === "desc" ? -1 : 1, sort = g("sira") || "ad";
  const all = pos.map((p) => { const s = sm.get(p.serialId)!; return { id: `${p.serialId}:${p.warehouseId}`, code: s.code, kind: s.kind, qty: p.qty, warehouse: wm.get(p.warehouseId) ?? "—", expiry: s.expiry ? s.expiry.toISOString().slice(0, 10) : "" }; })
    .sort((a, b) => dir * (sort === "skt" ? a.expiry.localeCompare(b.expiry) : sort === "depo" ? a.warehouse.localeCompare(b.warehouse, "tr") || a.code.localeCompare(b.code, "tr") : a.code.localeCompare(b.code, "tr", { numeric: true })));
  const page = Math.max(1, Math.min(1000, Number(g("sayfa")) || 1));
  return Response.json({ total: all.length, page, pages: Math.max(1, Math.ceil(all.length / PAGE)), product: product.name, track: product.trackMode, rows: all.slice((page - 1) * PAGE, page * PAGE) });
}
