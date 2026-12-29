import Link from "next/link";
import { WAYBILL_STOCK } from "@/lib/waybill-core";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, F } from "@/components/ui";
import { CustomerPick } from "@/components/customer-pick";
import { isoDate, n } from "@/lib/format";
import { CURRENCIES } from "@/lib/fx";
import { saveWaybill } from "@/app/actions/waybills";
import { WAYBILL_TYPE, isWaybillType, orderToWaybillLines, projectToWaybillLines, type WaybillType } from "@/lib/waybill";
import { orderFormRefs } from "@/lib/orderData";
import { priceFor } from "@/lib/pricing";
import { WaybillForm, type WbItem, type WbLine } from "../waybill-form";
import { ShippingFields } from "../shipping-fields";
import { NumInput } from "@/components/num-input";

const HINT: Record<WaybillType, string> = {
  SATIS: "Müşteriye giden mal. Kesilince seçilen depodan stok düşer; fatura sonra bu irsaliyeden kesilir ve stok tekrar düşmez.",
  ALIS: "Tedarikçiden gelen mal. Kesilince seçilen depoya stok girer; alış faturası sonra bu irsaliyeden girilir.",
  SATIS_IADE: "Müşterinin iade ettiği mal. Kesilince seçilen depoya stok girer.",
  ALIS_IADE: "Tedarikçiye iade edilen mal. Kesilince seçilen depodan stok düşer.",
  TRANSFER: "Depolar arası sevk. Çıkış deposundan düşer, giriş deposuna girer; faturası olmaz.",
};

export default async function YeniIrsaliye({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("waybills.manage");
  const sp = await searchParams;
  const order = sp.siparis ? await orderToWaybillLines(sp.siparis) : null;
  const project = !order && sp.proje ? await projectToWaybillLines(sp.proje) : null;
  const src = order ?? project;
  const err = src && "error" in src ? src.error : null;
  const type: WaybillType = order || project ? "SATIS" : isWaybillType(sp.tur ?? "") ? (sp.tur as WaybillType) : "SATIS";
  const custId = order && !("error" in order) ? order.order.customerId : project && !("error" in project) ? project.project.customerId : sp.customerId;
  const c = type !== "TRANSFER" && custId ? await db.customer.findFirst({ where: { id: custId, deletedAt: null }, select: { id: true, name: true } }) : null;
  const [ofr, vehicles] = await Promise.all([
    orderFormRefs(c?.id ?? null),
    db.vehicle.findMany({ where: { isActive: true }, orderBy: { plate: "asc" }, select: { id: true, plate: true, name: true, driverName: true } }),
  ]);
  const fixed = !!src && !err;
  let items: WbItem[] = [];
  let init: WbLine[] = [];
  let currency = "TRY";
  let whDefault: string | null = null;
  if (fixed && order && !("error" in order)) {
    currency = order.order.currency; whDefault = order.order.warehouseId;
    const tr = await db.product.findMany({ where: { id: { in: order.lines.map((l) => l.productId).filter((v): v is string => !!v) } }, select: { id: true, trackMode: true } });
    init = order.lines.map((l) => ({ productId: l.productId, name: l.name, quantity: l.quantity, unit: l.unit, unitPrice: l.unitPrice, vatRate: l.vatRate, discountPct: 0, serials: "", max: l.max, salesOrderLineId: l.salesOrderLineId, track: tr.find((p) => p.id === l.productId)?.trackMode ?? null }));
  } else if (fixed && project && !("error" in project)) {
    init = project.lines.map((l) => ({ productId: l.productId, name: l.name, quantity: l.quantity, unit: l.unit, unitPrice: l.unitPrice, vatRate: l.vatRate, discountPct: 0, serials: "", max: l.max, projectItemId: l.projectItemId, track: null }));
  } else if (type === "TRANSFER" || c) {
    const ps = await db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true, code: true, vatRate: true, trackMode: true, purchasePrice: true, unit: { select: { name: true } } }, orderBy: { name: "asc" } });
    const buy = type === "ALIS" || type === "ALIS_IADE";
    const prices = buy || type === "TRANSFER" ? null : await priceFor(c?.id, ps.map((p) => p.id));
    items = ps.map((p) => {
      const pr = prices?.get(p.id);
      const price = buy ? n(p.purchasePrice ?? 0) : pr && pr.currency === "TRY" ? (pr.incl ? pr.price / (1 + p.vatRate / 100) : pr.price) * (1 - (pr.discountPct ?? 0) / 100) : 0;
      return { id: p.id, name: p.name, code: p.code, unit: p.unit?.name ?? "adet", price: Math.round(price * 10000) / 10000, vatRate: p.vatRate, track: p.trackMode };
    });
  }
  const inbound = type === "ALIS" || type === "SATIS_IADE";
  const keep = { tur: type };
  const title = order && !("error" in order) ? `Sipariş ${order.order.docNo} → irsaliye` : project && !("error" in project) ? `${project.project.name} → irsaliye` : `Yeni ${WAYBILL_TYPE[type].toLocaleLowerCase("tr-TR")}`;
  return (
    <>
      <PageHead title={title} sub={HINT[type]}>
        <Link className="btn" href="/irsaliye">İrsaliyeler</Link>
      </PageHead>
      {!src ? (
        <div className="tabs">{(Object.keys(WAYBILL_TYPE) as WaybillType[]).map((t) => <Link key={t} href={`/irsaliye/yeni?tur=${t}${c && t !== "TRANSFER" ? `&customerId=${c.id}` : ""}`} className={type === t ? "on" : ""}>{WAYBILL_TYPE[t]}</Link>)}</div>
      ) : null}
      {err ? <div className="flash err">{err}</div> : null}
      {err ? null : type !== "TRANSFER" && !c ? (
        <Card title={type === "ALIS" || type === "ALIS_IADE" ? "Tedarikçi (cari)" : "Müşteri"}>
          <CustomerPick path="/irsaliye/yeni" q={sp.mq} keep={keep} />
        </Card>
      ) : (
        <WaybillForm action={saveWaybill} items={items} init={init} fixed={fixed} buy={type === "ALIS" || type === "ALIS_IADE"} outgoing={WAYBILL_STOCK[type as keyof typeof WAYBILL_STOCK] === -1} showPrice={type !== "TRANSFER" && !(project && fixed)} currency={currency}>
          <input type="hidden" name="type" value={type} />
          {c ? <input type="hidden" name="customerId" value={c.id} /> : null}
          {order && !("error" in order) ? <input type="hidden" name="salesOrderId" value={order.order.id} /> : null}
          {project && !("error" in project) ? <input type="hidden" name="projectId" value={project.project.id} /> : null}
          <Card title={c ? `${WAYBILL_TYPE[type]} · ${c.name}` : WAYBILL_TYPE[type]}>
            {c && !src ? <p className="small"><Link href={`/irsaliye/yeni?tur=${type}`}>Cariyi değiştir</Link></p> : null}
            <div className="form-grid">
              <F label="İrsaliye tarihi"><input type="date" name="date" required defaultValue={isoDate(new Date())} /></F>
              <F label={type === "TRANSFER" ? "Çıkış deposu" : inbound ? "Giriş deposu" : "Çıkış deposu"}>
                <select name="warehouseId" required defaultValue={whDefault ?? ofr.warehouses[0]?.id}>
                  {ofr.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </F>
              {type === "TRANSFER" ? (
                <F label="Giriş deposu">
                  <select name="toWarehouseId" required defaultValue={ofr.warehouses[1]?.id}>
                    {ofr.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </F>
              ) : null}
              {!fixed && type !== "TRANSFER" ? (
                <>
                  <F label="Para birimi"><select name="currency" defaultValue="TRY">{CURRENCIES.map((x) => <option key={x}>{x}</option>)}</select></F>
                  <F label="Döviz kuru (TL değilse)"><NumInput kind="rate" name="fxRate" min="0" /></F>
                </>
              ) : null}
            </div>
            <h3>Sevk bilgisi</h3>
            <ShippingFields vehicles={vehicles} addresses={ofr.addresses} supplierDoc={type === "ALIS" || type === "ALIS_IADE"} w={null} />
          </Card>
        </WaybillForm>
      )}
    </>
  );
}
