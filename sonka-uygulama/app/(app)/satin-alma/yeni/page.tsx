import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, F } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { isoDate, n } from "@/lib/format";
import { savePurchaseOrder } from "@/app/actions/purchaseOrders";
import { supplierPrices } from "@/lib/pricing";
import { allRates } from "@/lib/fx";
import { WaybillForm, type WbItem, type WbLine } from "../../irsaliye/waybill-form";

/** [MÜŞTERİ 11b.2] Yeni / düzenlenen satın alma siparişi. Fiyatlar KDV hariç; ürün seçilince son alış fiyatı gelir. */
export default async function YeniSatinAlma({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("purchase.manage");
  const sp = await searchParams;
  const prev = sp.id ? await db.purchaseOrder.findUnique({ where: { id: sp.id }, include: { lines: { orderBy: { sort: "asc" } } } }) : null;
  const editable = !prev || (prev.status === "ACIK" && prev.lines.every((l) => n(l.receivedQty) === 0));
  const supplierId = sp.customerId ?? prev?.supplierId;
  const c = supplierId ? await db.customer.findFirst({ where: { id: supplierId, deletedAt: null }, select: { id: true, name: true } }) : null;
  const [ps, warehouses, projects] = await Promise.all([
    c ? db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true, code: true, vatRate: true, purchasePrice: true, unit: { select: { name: true } } }, orderBy: { name: "asc" } }) : [],
    db.warehouse.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: [{ type: "asc" }, { name: "asc" }] }), // [DENETİM] merkez depo önce
    db.project.findMany({ where: { OR: [{ status: "DEVAM" }, ...(sp.proje ?? prev?.projectId ? [{ id: (sp.proje ?? prev?.projectId)! }] : [])] }, select: { id: true, name: true, code: true }, orderBy: { startDate: "desc" } }),
  ]);
  // [MÜŞTERİ REVİZE 2026-12-17] tedarikçinin geçerli fiyat listesindeki ürünler liste fiyatı ve iskontosuyla gelir (TL, KDV hariç)
  const sPrices = c ? await supplierPrices(c.id, await allRates()) : new Map();
  const items: WbItem[] = ps.map((p) => { const x = sPrices.get(p.id); return { id: p.id, name: p.name, code: p.code, unit: p.unit?.name ?? "adet", price: x ? Math.round(x.price * 100) / 100 : n(p.purchasePrice ?? 0), vatRate: p.vatRate, track: null, ...(x ? { disc: x.disc } : {}) }; });
  const listNames = [...new Set([...sPrices.values()].map((x) => x.src))];
  const init: WbLine[] = prev ? prev.lines.map((l) => ({ productId: l.productId, name: l.name, quantity: n(l.quantity), unit: l.unit, unitPrice: n(l.unitPrice), vatRate: l.vatRate, discountPct: n(l.discountPct), serials: "" })) : [];
  const keep: Record<string, string> = { ...(sp.proje ? { proje: sp.proje } : {}), ...(sp.id ? { id: sp.id } : {}) };
  return (
    <>
      <PageHead title={prev ? `Sipariş ${prev.docNo} düzenle` : "Yeni satın alma siparişi"} sub="Tedarikçiden istenen ürünler. Kaydetmek stok ve cariyi değiştirmez; mal gelince alış faturası siparişten girilir.">
        <Link className="btn" href={prev ? `/satin-alma/${prev.id}` : "/satin-alma"}>{prev ? "Siparişe dön" : "Satın alma siparişleri"}</Link>
      </PageHead>
      {!editable ? <div className="flash err">Malı gelmeye başlamış ya da kapanmış sipariş değiştirilemez.</div> : !c ? (
        <Card title="Tedarikçi (cari)"><CustomerPick path="/satin-alma/yeni" q={sp.mq} keep={keep} /></Card>
      ) : (
        <WaybillForm action={savePurchaseOrder} items={items} init={init} fixed={false} showPrice currency="TRY" serials={false} buy submitLabel="Siparişi kaydet" confirm="Satın alma siparişi kaydedilsin mi? Stok ve cari değişmez.">
          {prev ? <input type="hidden" name="id" value={prev.id} /> : null}
          <input type="hidden" name="supplierId" value={c.id} />
          <Card title={`Tedarikçi · ${c.name}`}>
            {listNames.length ? <p className="small muted">Fiyatlar tedarikçinin fiyat listesinden geliyor ({listNames.join(", ")}); listede olmayan ürünlerde son alış fiyatı gelir. Satırda değiştirilebilir.</p> : null}
            <p className="small"><Link href={`/satin-alma/yeni${Object.keys(keep).length ? `?${new URLSearchParams(keep)}` : ""}`}>Tedarikçiyi değiştir</Link></p>
            <div className="form-grid">
              <F label="Sipariş tarihi"><input type="date" name="date" required defaultValue={isoDate(prev?.date ?? new Date())} /></F>
              <F label="Beklenen teslim tarihi"><input type="date" name="deliveryDate" defaultValue={prev?.deliveryDate ? isoDate(prev.deliveryDate) : ""} /></F>
              <F label="Gireceği depo"><select name="warehouseId" defaultValue={prev?.warehouseId ?? warehouses[0]?.id ?? ""}><option value="">Faturada seçilir</option>{warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></F>
              <F label="Proje"><select name="projectId" defaultValue={sp.proje ?? prev?.projectId ?? ""}><option value="">Projeye bağlı değil</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.code ? `${p.code} · ` : ""}{p.name}</option>)}</select></F>
              <label className="f wide">Not<input name="note" defaultValue={prev?.note ?? ""} maxLength={500} /></label>
            </div>
          </Card>
        </WaybillForm>
      )}
    </>
  );
}
