import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, qty } from "@/lib/format";
import { stockRefs, WH_TYPE } from "@/lib/stockView";
import { PageHead, Card, Table, Empty, SubTabs, stockTabs } from "@/components/ui";
import { Submit } from "@/components/client";
import { adjustLevel, deleteLevel } from "@/app/actions/stock";
import { FEATURES } from "@/lib/features";
import { StockOps } from "./stock-ops";

type SP = { q?: string; depo?: string; eksi?: string; urun?: string; islem?: string };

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
  // Stok girişi / çıkışı / transfer tek yerde: bu sayfada (ürün kartından gelince ürün seçili gelir)
  const opProduct = manage && sp.urun ? await db.product.findFirst({ where: { id: sp.urun, deletedAt: null }, include: { unit: true } }) : null;
  const opUnit2 = opProduct?.unit2Id ? await db.unit.findUnique({ where: { id: opProduct.unit2Id } }) : null;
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
    all && FEATURES.partner ? db.partnerLoan.count({ where: { closedAt: null } }) : 0,
    db.stockLevel.groupBy({ by: ["warehouseId", "owner", "ownerPartnerId"], where: { NOT: { quantity: 0 }, product: { deletedAt: null } }, _sum: { quantity: true }, _count: true }),
  ]);
  const whs = all ? refs.warehouses : [myVan!];
  // depoya bağlı aktif ayırmalar ve depo bazında min (ürün kartındaki depo satırı)
  const pIds = [...new Set(rows.map((l) => l.productId))];
  const [resv, locs] = await Promise.all([
    pIds.length ? db.stockReservation.groupBy({ by: ["productId", "warehouseId"], where: { productId: { in: pIds }, status: "ACTIVE", warehouseId: { not: null }, OR: [{ validUntil: null }, { validUntil: { gte: new Date() } }] }, _sum: { quantity: true } }) : [],
    pIds.length ? db.productLocation.findMany({ where: { productId: { in: pIds } }, select: { productId: true, warehouseId: true, minQty: true, aisle: true, rack: true, bin: true } }) : [],
  ]);
  const resM = new Map(resv.map((r) => [`${r.productId}:${r.warehouseId}`, n(r._sum.quantity)]));
  const locM = new Map(locs.map((x) => [`${x.productId}:${x.warehouseId}`, x]));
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
      {manage ? (
        <div id="stok-islem">
          <Card title={opProduct ? `Stok girişi, çıkışı, transfer · ${opProduct.name}` : "Stok girişi, çıkışı, transfer"} right={opProduct ? <Link className="small" href="/stok">Başka ürün</Link> : undefined}>
            <StockOps refs={refs} open={sp.islem ?? (opProduct ? "OUT" : undefined)} product={opProduct ? { id: opProduct.id, kind: opProduct.kind, trackMode: opProduct.trackMode, unitName: opProduct.unit?.name ?? null, unit2Name: opUnit2?.name ?? null, unit2Factor: opProduct.unit2Factor != null ? n(opProduct.unit2Factor) : null } : undefined} />
          </Card>
        </div>
      ) : null}
      {all && (negCount || loans) ? (
        <div className="card" style={{ borderColor: "var(--bad)", color: "var(--bad)" }}>
          {negCount ? <>{negCount} eksi stok satırı var · </> : null}{loans ? <>{loans} açık ödünç var · </> : null}
          <Link href="/stok/eksi">nereden geldiğini seçip kapatın</Link>
        </div>
      ) : null}
      {all ? (
        <Card title={FEATURES.partner ? "Kimin malı, nerede?" : "Depolar"}>
          {FEATURES.partner ? <p className="small muted">Firma malı ve partner malı ayrı tutulur; partner malı firma stoğuna sayılmaz.</p> : null}
          {owners.size === 0 ? <Empty>Henüz stok yok.</Empty> : FEATURES.partner ? [...owners.values()].map((o) => (
            <div key={o.label} className="small"><b>{o.label}: {qty(o.total)}</b> · {o.parts.map((p) => `${p.name} ${qty(p.q)}`).join(" · ")}</div>
          )) : null}
          <div className="cards" style={{ marginTop: 10 }}>
            {whs.map((w) => {
              const gs = byWh.filter((g) => g.warehouseId === w.id);
              return (
                <Link key={w.id} href={`/stok?depo=${w.id}`} className="card" style={w.id === depo ? { outline: "2px solid var(--accent, #2563eb)" } : undefined}>
                  <b>{w.name}</b><span className="small muted">{WH_TYPE[w.type]}{w.vanOwner ? ` · ${w.vanOwner.name}` : ""}{FEATURES.partner && w.partner ? ` · ${w.partner.name}` : ""}</span>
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
          <Table head={["Ürün", "Kod", "Grup", "Depo", ...(FEATURES.partner ? ["Sahibi"] : []), "Miktar", "Ayrılan", "Kullanılabilir", "Min", ...(manage ? [""] : [])]} foot={<tr><td colSpan={FEATURES.partner ? 10 : 9} className="small muted">{rows.length} kayıt · Ayrılan: bu depo için ayrılan stok; depo seçilmeden ayrılan <Link href="/stok/rezervasyon">Ayrılan stok</Link> sekmesinde</td></tr>}>
            {rows.map((l) => {
              const k = `${l.productId}:${l.warehouseId}`; const firm = l.owner === "FIRMA";
              const res = firm ? resM.get(k) ?? 0 : 0; const loc = locM.get(k); const free = n(l.quantity) - res;
              const min = loc?.minQty == null ? null : n(loc.minQty);
              return (
              <tr key={l.id}>
                <td>{can(u, "catalog.manage") ? <Link href={`/urunler?id=${l.productId}`}>{l.product.name}</Link> : l.product.name}</td>
                <td>{l.product.code ?? "—"}</td><td>{l.product.category?.name ?? "—"}</td><td>{l.warehouse.name}{loc && (loc.aisle || loc.rack || loc.bin) ? <div className="small muted">{[loc.aisle, loc.rack, loc.bin].filter(Boolean).join("-")}</div> : null}</td>{FEATURES.partner ? <td>{refs.ownerName(l.owner, l.ownerPartnerId)}</td> : null}
                <td className="r" style={n(l.quantity) < 0 ? { color: "var(--bad)" } : undefined}>{qty(l.quantity)} {l.product.unit?.name ?? ""}</td>
                <td className="r">{res ? qty(res) : "—"}</td>
                <td className="r" style={free < 0 || (min != null && free < min) ? { color: "var(--bad)" } : undefined}>{firm ? qty(free) : "—"}</td>
                <td className="r">{min == null ? "—" : qty(min)}</td>
                {manage ? (
                  <td className="actions">
                    <details><summary className="small">Düzelt</summary>
                      <form action={adjustLevel} className="inline"><input type="hidden" name="id" value={l.id} /><input name="quantity" inputMode="decimal" defaultValue={String(n(l.quantity))} style={{ width: 80 }} /><input name="note" placeholder="Sayım notu" /><Submit className="sm">Kaydet</Submit></form>
                    </details>
                    <form action={deleteLevel}><input type="hidden" name="id" value={l.id} /><Submit className="sm danger" confirm="Stok kaydı silinsin mi? Miktar sıfırlanır.">Sil</Submit></form>
                  </td>
                ) : null}
              </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
