import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, n, qty } from "@/lib/format";
import { stockRefs, WarehouseOptions } from "@/lib/stockView";
import { RES_STATUS, reservedMap } from "@/lib/stockExtra";
import { PageHead, Card, Table, Empty, SubTabs } from "@/components/ui";
import { sideTabs } from "@/lib/menu-tabs";
import { Submit } from "@/components/client";
import { CustomerPick } from "@/components/customer-pick";
import { closeReservation, reserveStock } from "@/app/actions/stock";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type SP = { urun?: string; durum?: string; customerId?: string; mq?: string; proje?: string };

/** Ayrılan stok (Wolvox STOK_REZERVASYON): bir proje ya da cari için stok ayrılır, kullanılabilir stoktan düşülür. */
export default async function Rezervasyon({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("stock.viewAll", "stock.manage");
  const manage = can(u, "stock.manage");
  const sp = await searchParams;
  const status = sp.durum === "kapali" ? { not: "ACTIVE" } : sp.durum === "tumu" ? undefined : "ACTIVE";
  const where: Prisma.StockReservationWhereInput = { ...(status ? { status } : {}), ...(sp.urun ? { productId: sp.urun } : {}) };
  const [refs, rows, products, proj, cust] = await Promise.all([
    stockRefs(),
    db.stockReservation.findMany({ where, orderBy: { createdAt: "desc" }, take: 500 }),
    manage ? db.product.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" }, select: { id: true, name: true, code: true }, take: 3000 }) : [],
    sp.proje ? db.project.findUnique({ where: { id: sp.proje }, select: { id: true, name: true } }) : null,
    sp.customerId ? db.customer.findFirst({ where: { id: sp.customerId, deletedAt: null }, select: { id: true, name: true } }) : null,
  ]);
  const pIds = [...new Set(rows.map((r) => r.productId))];
  const [prods, levels, reserved] = await Promise.all([
    db.product.findMany({ where: { id: { in: pIds } }, select: { id: true, name: true, code: true, unit: { select: { name: true } } } }),
    db.stockLevel.groupBy({ by: ["productId"], where: { productId: { in: pIds }, owner: "FIRMA" }, _sum: { quantity: true } }),
    reservedMap(db, pIds),
  ]);
  const pm = new Map(prods.map((p) => [p.id, p]));
  const lm = new Map(levels.map((l) => [l.productId, n(l._sum.quantity)]));
  const wm = new Map(refs.warehouses.map((w) => [w.id, w.name]));
  const now = new Date();
  const tab = (v: string, label: string) => <Link className={`btn sm${(sp.durum ?? "") === v ? " primary" : ""}`} href={`/stok/rezervasyon?${new URLSearchParams({ ...(v ? { durum: v } : {}), ...(sp.urun ? { urun: sp.urun } : {}) })}`}>{label}</Link>;
  return (
    <>
      <PageHead title="Ayrılan stok" sub="Bir müşteri için ayrılan miktar eldeki stoktan düşülerek kullanılabilir stok bulunur. Süresi geçen ayırma kendiliğinden sayılmaz." />
      <SubTabs items={await sideTabs("stock", "/stok")} active="/stok/rezervasyon" />
      {manage ? (
        <Card title="Stok ayır">
          <KeepForm action={reserveStock} className="inline">
            <label className="f">Ürün<select name="productId" required defaultValue={sp.urun ?? ""}><option value="" disabled>Seçin</option>{products.map((p) => <option key={p.id} value={p.id}>{p.code ? `${p.code} · ` : ""}{p.name}</option>)}</select></label>
            <label className="f">Depo<select name="warehouseId" defaultValue=""><option value="">Tüm depolar</option><WarehouseOptions refs={refs} /></select></label>
            <label className="f">Miktar<NumInput kind="qty" name="quantity" required style={{ width: 90 }} /></label>
            {cust ? (
              <><input type="hidden" name="refType" value="Customer" /><input type="hidden" name="refId" value={cust.id} /><span className="f">Cari<b>{cust.name}</b> <Link className="small" href={`/stok/rezervasyon${sp.urun ? `?urun=${sp.urun}` : ""}`}>değiştir</Link></span></>
            ) : null}
            <label className="f">Geçerlilik<input type="date" name="validUntil" min={isoDate(now)} /></label>
            <label className="f">Not<input name="note" maxLength={200} /></label>
            <Submit className="primary">Ayır</Submit>
          </KeepForm>
          {!cust ? <details style={{ marginTop: 8 }} open={!!sp.mq}><summary className="small">Bir müşteri için ayır</summary><CustomerPick path="/stok/rezervasyon" q={sp.mq} keep={{ urun: sp.urun }} /></details> : null}
          <p className="small muted" style={{ marginTop: 8 }}>Projede kullanılacak mal {proj ? <Link href={`/projeler/${proj.id}?ekle=PRODUCT_USE#kalem-ekle`}>{proj.name} · Malzeme çıkışı</Link> : "proje sayfasındaki Malzeme çıkışı"} ile depodan doğrudan projeye yazılır.</p>
        </Card>
      ) : null}
      <Card right={<span className="inline">{tab("", "Açık")}{tab("kapali", "Kapanan")}{tab("tumu", "Tümü")}{sp.urun ? <Link className="btn sm" href="/stok/rezervasyon">Tüm ürünler</Link> : null}</span>}>
        {rows.length === 0 ? <Empty>Ayrılmış stok yok.</Empty> : (
          <Table head={["Tarih", "Ürün", "Depo", "Miktar", "Kime", "Geçerlilik", "Eldeki / kullanılabilir", "Durum", ""]}>
            {rows.map((r) => {
              const p = pm.get(r.productId); const on = lm.get(r.productId) ?? 0; const free = on - (reserved.get(r.productId) ?? 0);
              const expired = r.status === "ACTIVE" && r.validUntil && r.validUntil < now;
              return (
                <tr key={r.id}>
                  <td>{d(r.createdAt)}</td>
                  <td><Link href={`/urunler?id=${r.productId}`}>{p?.name ?? "?"}</Link>{p?.code ? <div className="small muted">{p.code}</div> : null}</td>
                  <td>{r.warehouseId ? wm.get(r.warehouseId) ?? "—" : "Tümü"}</td>
                  <td className="r">{qty(n(r.quantity))} {p?.unit?.name ?? ""}</td>
                  <td>{r.refType === "Project" && r.refId ? <Link href={`/projeler/${r.refId}`}>{r.refLabel}</Link> : r.refType === "Customer" && r.refId ? <Link href={`/musteriler/${r.refId}`}>{r.refLabel}</Link> : r.refLabel ?? "—"}{r.note ? <div className="small muted">{r.note}</div> : null}</td>
                  <td>{r.validUntil ? d(r.validUntil) : "—"}{expired ? <div className="small" style={{ color: "var(--bad)" }}>süresi geçti</div> : null}</td>
                  <td className="r">{qty(on)} / <span style={free < 0 ? { color: "var(--bad)" } : undefined}>{qty(free)}</span></td>
                  <td>{RES_STATUS[r.status] ?? r.status}{r.closedAt ? <div className="small muted">{d(r.closedAt)}</div> : null}</td>
                  <td>{manage && r.status === "ACTIVE" ? (
                    <span className="inline">
                      <KeepForm action={closeReservation}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="USED" /><Submit className="sm">Kullanıldı</Submit></KeepForm>
                      <KeepForm action={closeReservation}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="RELEASED" /><Submit className="sm" confirm="Ayırma iptal edilsin mi?">İptal</Submit></KeepForm>
                    </span>
                  ) : null}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
