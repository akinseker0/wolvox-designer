import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, qty } from "@/lib/format";
import { stockRefs, WH_TYPE } from "@/lib/stockView";
import { PageHead, Card, Table, Empty, SubTabs, stockTabs } from "@/components/ui";
import { Submit } from "@/components/client";
import { adjustLevel, deleteLevel } from "@/app/actions/stock";

type SP = { q?: string; depo?: string; eksi?: string };

export default async function Stok({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("stock.viewAll", "stock.ownVan", "stock.manage");
  const sp = await searchParams;
  const all = can(u, "stock.viewAll", "stock.manage");
  const manage = can(u, "stock.manage");
  const refs = await stockRefs();
  const myVan = refs.warehouses.find((w) => w.vanOwnerId === u.id);
  if (!all && !myVan) {
    return <><PageHead title="Stok" /><Card><Empty>Size bağlı araç deposu yok.</Empty></Card></>;
  }
  const depo = all ? sp.depo : myVan!.id;
  const q = sp.q?.trim();
  const where: Prisma.StockLevelWhereInput = {
    product: { deletedAt: null, ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }, { barcode: { contains: q } }] } : {}) },
    ...(depo ? { warehouseId: depo } : {}),
    ...(sp.eksi ? { quantity: { lt: 0 } } : { NOT: { quantity: 0 } }),
  };
  const [rows, negCount, loans, byWh] = await Promise.all([
    db.stockLevel.findMany({ where, include: { product: { include: { category: true, unit: true } }, warehouse: true }, orderBy: [{ product: { name: "asc" } }], take: 1000 }),
    all ? db.stockLevel.count({ where: { quantity: { lt: 0 } } }) : 0,
    all ? db.partnerLoan.count({ where: { closedAt: null } }) : 0,
    db.stockLevel.groupBy({ by: ["warehouseId", "owner", "ownerPartnerId"], where: { NOT: { quantity: 0 }, product: { deletedAt: null } }, _sum: { quantity: true }, _count: true }),
  ]);
  const whs = all ? refs.warehouses : [myVan!];
  const owners = new Map<string, { label: string; total: number; parts: { name: string; q: number }[] }>();
  for (const g of byWh) {
    const w = refs.warehouses.find((x) => x.id === g.warehouseId);
    if (!w || (!all && w.id !== myVan!.id)) continue;
    const key = g.owner + (g.ownerPartnerId ?? "");
    const o = owners.get(key) ?? { label: refs.ownerName(g.owner, g.ownerPartnerId), total: 0, parts: [] };
    o.total += n(g._sum.quantity); o.parts.push({ name: w.name, q: n(g._sum.quantity) });
    owners.set(key, o);
  }
  const exportQs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <>
      <PageHead title={all ? "Stok durumu" : `Stok · ${myVan!.name}`} sub={all ? "Depolardaki ürün miktarları. Düzelt ile sayım düzeltmesi, Sil ile kaldırma; fark harekete yazılır." : "Aracınızdaki ürünler (salt okunur)."}>
        {can(u, "stock.export") ? <a className="btn" href={`/stok/disa-aktar${exportQs ? "?" + exportQs : ""}`}>Excel&apos;e aktar</a> : null}
      </PageHead>
      {all ? <SubTabs items={stockTabs(can(u, "stock.manage"))} active="/stok" /> : null}
      {all && (negCount || loans) ? (
        <div className="card" style={{ borderColor: "var(--bad)", color: "var(--bad)" }}>
          {negCount ? <>{negCount} eksi stok satırı var · </> : null}{loans ? <>{loans} açık ödünç var · </> : null}
          <Link href="/stok/eksi">nereden geldiğini seçip kapatın</Link>
        </div>
      ) : null}
      {all ? (
        <Card title="Kimin malı, nerede?">
          <p className="small muted">Firma malı ve partner malı ayrı tutulur; partner malı firma stoğuna sayılmaz.</p>
          {owners.size === 0 ? <Empty>Henüz stok yok.</Empty> : [...owners.values()].map((o) => (
            <div key={o.label} className="small"><b>{o.label}: {qty(o.total)}</b> · {o.parts.map((p) => `${p.name} ${qty(p.q)}`).join(" · ")}</div>
          ))}
          <div className="cards" style={{ marginTop: 10 }}>
            {whs.map((w) => {
              const gs = byWh.filter((g) => g.warehouseId === w.id);
              return (
                <Link key={w.id} href={`/stok?depo=${w.id}`} className="card" style={w.id === depo ? { outline: "2px solid var(--accent, #2563eb)" } : undefined}>
                  <b>{w.name}</b><span className="small muted">{WH_TYPE[w.type]}{w.vanOwner ? ` · ${w.vanOwner.name}` : ""}{w.partner ? ` · ${w.partner.name}` : ""}</span>
                  <span className="small">{qty(gs.reduce((s, g) => s + n(g._sum.quantity), 0))} adet · {gs.reduce((s, g) => s + g._count, 0)} çeşit ürün</span>
                </Link>
              );
            })}
          </div>
        </Card>
      ) : null}
      <Card>
        <form className="inline" action="/stok" style={{ marginBottom: 8 }}>
          <input name="q" defaultValue={sp.q} placeholder="Ürün adı, kodu veya barkod..." />
          {all ? <select name="depo" defaultValue={sp.depo ?? ""}><option value="">Tüm depolar</option>{refs.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select> : null}
          <label className="small"><input type="checkbox" name="eksi" value="1" defaultChecked={!!sp.eksi} /> Sadece eksi stok</label>
          <button>Göster</button>
        </form>
        {rows.length === 0 ? <Empty>Kayıt yok.</Empty> : (
          <Table head={["Ürün", "Kod", "Grup", "Depo", "Sahibi", "Miktar", ...(manage ? [""] : [])]} foot={<tr><td colSpan={7} className="small muted">{rows.length} kayıt</td></tr>}>
            {rows.map((l) => (
              <tr key={l.id}>
                <td>{can(u, "catalog.manage") ? <Link href={`/urunler?id=${l.productId}`}>{l.product.name}</Link> : l.product.name}</td>
                <td>{l.product.code ?? "—"}</td><td>{l.product.category?.name ?? "—"}</td><td>{l.warehouse.name}</td><td>{refs.ownerName(l.owner, l.ownerPartnerId)}</td>
                <td className="r" style={n(l.quantity) < 0 ? { color: "var(--bad)" } : undefined}>{qty(l.quantity)} {l.product.unit?.name ?? ""}</td>
                {manage ? (
                  <td className="actions">
                    <details><summary className="small">Düzelt</summary>
                      <form action={adjustLevel} className="inline"><input type="hidden" name="id" value={l.id} /><input name="quantity" inputMode="decimal" defaultValue={String(n(l.quantity))} style={{ width: 80 }} /><input name="note" placeholder="Sayım notu" /><Submit className="sm">Kaydet</Submit></form>
                    </details>
                    <form action={deleteLevel}><input type="hidden" name="id" value={l.id} /><Submit className="sm danger" confirm="Stok kaydı silinsin mi? Miktar sıfırlanır.">Sil</Submit></form>
                  </td>
                ) : null}
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
