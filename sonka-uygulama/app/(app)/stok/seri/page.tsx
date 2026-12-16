import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, qty } from "@/lib/format";
import { moveKindLabel, moveSources, stockRefs } from "@/lib/stockView";
import { PageHead, Card, Table, Empty, SubTabs, stockTabs } from "@/components/ui";

type SP = { q?: string; urun?: string; durum?: string; id?: string };

/** Seri / lot takibi: numara arama, nerede olduğu, giriş-çıkış geçmişi */
export default async function Seri({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("stock.viewAll", "stock.manage");
  const sp = await searchParams;
  const q = sp.q?.trim();
  const where: Prisma.StockSerialWhereInput = {
    ...(sp.urun ? { productId: sp.urun } : {}),
    ...(q ? { OR: [{ code: { contains: q, mode: "insensitive" } }, { product: { name: { contains: q, mode: "insensitive" } } }] } : {}),
  };
  const [refs, serials, prod] = await Promise.all([
    stockRefs(),
    db.stockSerial.findMany({ where, orderBy: { createdAt: "desc" }, take: 500, include: { product: { select: { id: true, name: true, code: true, unit: { select: { name: true } } } } } }),
    sp.urun ? db.product.findUnique({ where: { id: sp.urun }, select: { name: true } }) : null,
  ]);
  const bal = await db.stockSerialMove.groupBy({ by: ["serialId", "warehouseId"], where: { serialId: { in: serials.map((s) => s.id) } }, _sum: { quantity: true } });
  const at = new Map<string, { wh: string; q: number }[]>();
  for (const b of bal) { const v = n(b._sum.quantity); if (v) at.set(b.serialId, [...(at.get(b.serialId) ?? []), { wh: b.warehouseId, q: v }]); }
  const wm = new Map(refs.warehouses.map((w) => [w.id, w.name]));
  const now = new Date();
  const rows = serials.filter((s) => (sp.durum === "stokta" ? at.has(s.id) : sp.durum === "cikti" ? !at.has(s.id) : true));
  const sel = sp.id ? serials.find((s) => s.id === sp.id) ?? await db.stockSerial.findUnique({ where: { id: sp.id }, include: { product: { select: { id: true, name: true, code: true, unit: { select: { name: true } } } } } }) : null;
  const history = sel ? await db.stockSerialMove.findMany({ where: { serialId: sel.id }, orderBy: { createdAt: "asc" } }) : [];
  const mvs = history.length ? await db.stockMovement.findMany({ where: { id: { in: history.flatMap((h) => (h.movementId ? [h.movementId] : [])) } }, select: { id: true, kind: true, reason: true, refType: true, refId: true, note: true, createdAt: true } }) : [];
  const mm = new Map(mvs.map((m) => [m.id, m]));
  const src = await moveSources(mvs);
  const keep = (extra: Record<string, string>) => `/stok/seri?${new URLSearchParams({ ...(q ? { q } : {}), ...(sp.urun ? { urun: sp.urun } : {}), ...(sp.durum ? { durum: sp.durum } : {}), ...extra })}`;
  return (
    <>
      <PageHead title="Seri / lot takibi" sub={prod ? `Ürün: ${prod.name}` : "Seri veya lot numarasıyla arayın: hangi depoda, ne zaman girdi, nereye çıktı."} />
      <SubTabs items={stockTabs(can(u, "stock.manage"))} active="/stok/seri" />
      <Card>
        <form className="inline" action="/stok/seri">
          {sp.urun ? <input type="hidden" name="urun" value={sp.urun} /> : null}
          <input name="q" defaultValue={q ?? ""} placeholder="Seri / lot no ya da ürün adı" />
          <select name="durum" defaultValue={sp.durum ?? ""}><option value="">Tümü</option><option value="stokta">Stokta</option><option value="cikti">Stoktan çıkmış</option></select>
          <button className="btn">Ara</button>
          {sp.urun ? <Link className="btn" href="/stok/seri">Tüm ürünler</Link> : null}
        </form>
      </Card>
      {sel ? (
        <Card title={`${sel.kind === "LOT" ? "Lot" : "Seri"} ${sel.code} · ${sel.product.name}`} right={<Link href={keep({})}>Kapat</Link>}>
          {sel.expiry ? <p className="small">Son kullanma: {d(sel.expiry)}{sel.expiry < now ? " (geçti)" : ""}</p> : null}
          {history.length === 0 ? <Empty>Hareket yok.</Empty> : (
            <Table head={["Tarih", "İşlem", "Depo", "Miktar", "Kaynak"]}>
              {history.map((h) => {
                const m = h.movementId ? mm.get(h.movementId) : undefined; const s = m ? src(m) : undefined;
                return <tr key={h.id}><td>{d(h.createdAt)}</td><td>{m ? moveKindLabel(m) : "—"}</td><td>{wm.get(h.warehouseId) ?? "—"}</td><td className="r">{n(h.quantity) > 0 ? "+" : ""}{qty(n(h.quantity))}</td><td>{s ? <Link href={s.href}>{s.label}</Link> : m?.note ?? "Elle"}</td></tr>;
              })}
            </Table>
          )}
        </Card>
      ) : null}
      <Card>
        {rows.length === 0 ? <Empty>Kayıt yok. Seri / lot, izlemesi açık bir ürüne stok girişi yapılırken yazılır.</Empty> : (
          <Table head={["Numara", "Tür", "Ürün", "Nerede", "Son kullanma", "İlk giriş"]}>
            {rows.map((s) => {
              const a = at.get(s.id);
              return (
                <tr key={s.id}>
                  <td><Link href={keep({ id: s.id })}>{s.code}</Link></td><td>{s.kind === "LOT" ? "Lot" : "Seri"}</td>
                  <td><Link href={`/urunler?id=${s.product.id}`}>{s.product.name}</Link></td>
                  <td>{a ? a.map((x) => `${wm.get(x.wh) ?? "?"}${s.kind === "LOT" ? ` (${qty(x.q)} ${s.product.unit?.name ?? ""})` : ""}`).join(", ") : <span className="muted">stokta değil</span>}</td>
                  <td style={s.expiry && s.expiry < now ? { color: "var(--bad)" } : undefined}>{s.expiry ? d(s.expiry) : "—"}</td>
                  <td>{d(s.createdAt)}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
