import Link from "next/link";
import { FileDown } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { n, qty, parseDate } from "@/lib/format";
import { remainingQty } from "@/lib/order";
import { WAYBILL_TYPE, WAYBILL_STATUS, WAYBILL_BADGE, INVOICE_STATE, INVOICE_TARGET, waybillInvoiceState, wbLineLeft, isWaybillType, type WaybillType } from "@/lib/waybill-core";

/**
 * [MÜŞTERİ 9a, 9b.8-11] İrsaliye ekranı. Görünümler: sevk bekleyen siparişler, teslim bekleyen (yolda), teslim edilen,
 * faturalanmamış (seçip tek faturaya aktarma), bekleyen ürünler (siparişte sevk edilmemiş miktar), tüm geçmiş.
 */
const VIEWS: Record<string, string> = { bekleyen: "Sevk bekleyen siparişler", urunler: "Bekleyen ürünler", yolda: "Teslim bekleyen", teslim: "Teslim edilen", faturasiz: "Faturalanmamış", "": "Tüm irsaliyeler" };

export default async function Irsaliyeler({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("waybills.manage");
  const sp = await searchParams;
  const view = sp.g !== undefined && sp.g in VIEWS ? sp.g : "yolda";
  const term = sp.q?.trim() ?? "";
  const tur = isWaybillType(sp.tur) ? sp.tur : "";
  const from = parseDate(sp.bas ?? ""), to = parseDate(sp.bit ?? "");
  const href = (g: string) => `/irsaliye?${new URLSearchParams({ g })}`;
  const head = (
    <PageHead title="İrsaliye ve sevkiyat" sub="Malın çıkışı ve girişi irsaliyeyle olur; fatura sonra irsaliyeden kesilir. Kısmi sevk, depolar arası sevk ve teslim kaydı burada.">
      <Link className="btn" href="/irsaliye/araclar">Araçlar</Link>
      <Link className="btn" href="/irsaliye/yeni?tur=TRANSFER">Depolar arası sevk</Link>
      <Link className="btn" href="/irsaliye/yeni?tur=ALIS">Alış irsaliyesi</Link>
      <Link className="btn primary" href="/irsaliye/yeni?tur=SATIS">Satış irsaliyesi kes</Link>
    </PageHead>
  );
  const tabs = <div className="tabs">{Object.entries(VIEWS).map(([k, v]) => <Link key={k} href={href(k)} className={view === k ? "on" : ""}>{v}</Link>)}</div>;

  if (view === "bekleyen" || view === "urunler") {
    const os = await db.salesOrder.findMany({
      where: { status: { in: ["ACIK", "KISMI"] }, ...(term ? { OR: [{ docNo: { contains: term, mode: "insensitive" } }, { customer: { name: { contains: term, mode: "insensitive" } } }] } : {}) },
      include: { customer: { select: { id: true, name: true } }, lines: true }, orderBy: [{ deliveryDate: { sort: "asc", nulls: "last" } }, { date: "asc" }], take: 300,
    });
    const whs = new Map((await db.warehouse.findMany({ select: { id: true, name: true } })).map((x) => [x.id, x.name]));
    const open = os.map((o) => ({ o, left: o.lines.filter((l) => remainingQty(l) > 0) })).filter((x) => x.left.length);
    const now = new Date();
    if (view === "urunler") {
      const by = new Map<string, { name: string; unit: string | null; qty: number; orders: number }>();
      for (const { left } of open) for (const l of left) {
        const k = l.productId ?? `ad:${l.name}`;
        const cur = by.get(k) ?? { name: l.name, unit: l.unit, qty: 0, orders: 0 };
        cur.qty += remainingQty(l); cur.orders += 1; by.set(k, cur);
      }
      const ids = [...by.keys()].filter((k) => !k.startsWith("ad:"));
      const lv = await db.stockLevel.groupBy({ by: ["productId"], where: { productId: { in: ids } }, _sum: { quantity: true } });
      const stock = new Map(lv.map((x) => [x.productId, n(x._sum.quantity ?? 0)]));
      const rows = [...by.entries()].sort((a, b) => b[1].qty - a[1].qty);
      return (
        <>
          {head}{tabs}
          <Card>
            {!rows.length ? <Empty>Sevk edilmeyi bekleyen ürün yok.</Empty> : (
              <Table head={["Ürün", "Sevk bekleyen", "Sipariş sayısı", "Toplam stok", ""]}>
                {rows.map(([k, r]) => {
                  const st = stock.get(k);
                  return (
                    <tr key={k}>
                      <td>{k.startsWith("ad:") ? r.name : <Link href={`/urunler/${k}`}>{r.name}</Link>}</td>
                      <td className="r">{qty(r.qty)} {r.unit ?? ""}</td>
                      <td className="r">{r.orders}</td>
                      <td className="r">{st == null ? "—" : qty(st)}</td>
                      <td>{st != null && st < r.qty ? <span className="badge b-warn">Stok yetmiyor</span> : null}</td>
                    </tr>
                  );
                })}
              </Table>
            )}
          </Card>
        </>
      );
    }
    return (
      <>
        {head}{tabs}
        <Card>
          <form className="inline filters"><input type="hidden" name="g" value="bekleyen" /><input name="q" defaultValue={term} placeholder="Sipariş no, müşteri" /><button>Süz</button></form>
          {!open.length ? <Empty>Sevk bekleyen sipariş yok.</Empty> : (
            <Table head={["Sipariş", "Müşteri", "Teslim tarihi", "Depo", "Bekleyen kalem", ""]}>
              {open.map(({ o, left }) => (
                <tr key={o.id}>
                  <td><Link href={`/siparisler/${o.id}`}>{o.docNo}</Link></td>
                  <td><Link href={`/musteriler/${o.customer.id}`}>{o.customer.name}</Link></td>
                  <td>{o.deliveryDate ? o.deliveryDate.toLocaleDateString("tr-TR") : "—"}{o.deliveryDate && o.deliveryDate < now ? <div><span className="badge b-bad">Gecikti</span></div> : null}</td>
                  <td>{o.warehouseId ? whs.get(o.warehouseId) ?? "—" : "—"}</td>
                  <td className="small">{left.map((l) => `${l.name} ${qty(remainingQty(l))}`).join(", ")}</td>
                  <td><Link className="btn sm" href={`/irsaliye/yeni?siparis=${o.id}`}>İrsaliye kes</Link></td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      </>
    );
  }

  const viewWhere: Prisma.WaybillWhereInput =
    view === "yolda" ? { status: "SEVK" }
    : view === "teslim" ? { status: "TESLIM" }
    : view === "faturasiz" ? { cancelledAt: null, type: { not: "TRANSFER" }, projectId: null }
    : {};
  const where: Prisma.WaybillWhereInput = {
    AND: [viewWhere, tur ? { type: tur } : {},
      from ? { date: { gte: from } } : {}, to ? { date: { lte: new Date(to.getTime() + 86399999) } } : {},
      term ? { OR: [{ docNo: { contains: term, mode: "insensitive" } }, { customer: { name: { contains: term, mode: "insensitive" } } }, { plate: { contains: term, mode: "insensitive" } }, { cargoTrackNo: { contains: term, mode: "insensitive" } }, { lines: { some: { name: { contains: term, mode: "insensitive" } } } }] } : {}],
  };
  let ws = await db.waybill.findMany({
    where, orderBy: [{ date: "desc" }, { docNo: "desc" }], take: 300,
    include: { customer: { select: { id: true, name: true } }, warehouse: { select: { name: true } }, toWarehouse: { select: { name: true } }, lines: { select: { quantity: true, invoicedQty: true, projectItemId: true } } },
  });
  if (view === "faturasiz") ws = ws.filter((w) => w.lines.some((l) => wbLineLeft(l) > 0));
  return (
    <>
      {head}{tabs}
      <Card>
        <form className="inline filters">
          <input type="hidden" name="g" value={view} />
          <select name="tur" defaultValue={tur}><option value="">Tüm türler</option>{Object.entries(WAYBILL_TYPE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <input type="date" name="bas" defaultValue={sp.bas ?? ""} title="Başlangıç" />
          <input type="date" name="bit" defaultValue={sp.bit ?? ""} title="Bitiş" />
          <input name="q" defaultValue={term} placeholder="İrsaliye no, cari, plaka, takip no, ürün" style={{ minWidth: 240 }} />
          <button>Süz</button>
        </form>
        {!ws.length ? <Empty>Bu görünümde irsaliye yok.</Empty> : (
          <form action="/irsaliye/faturala">
            {view === "faturasiz" ? <p className="small muted">Aynı türden ve aynı carinin irsaliyelerini işaretleyip tek faturaya aktarabilirsiniz. <button className="btn sm primary">Seçilenlerden fatura</button></p> : null}
            <Table head={[view === "faturasiz" ? "" : null, "İrsaliye no", "Tarih", "Tür", "Müşteri / tedarikçi / depo", "Durum", "Fatura", ""].filter((x) => x !== null) as string[]}>
              {ws.map((w) => {
                const st = waybillInvoiceState(w);
                return (
                  <tr key={w.id}>
                    {view === "faturasiz" ? <td className="c"><input type="checkbox" name="id" value={w.id} aria-label={w.docNo} /></td> : null}
                    <td><Link href={`/irsaliye/${w.id}`}>{w.docNo}</Link></td>
                    <td>{w.date.toLocaleDateString("tr-TR")}</td>
                    <td>{WAYBILL_TYPE[w.type] ?? w.type}</td>
                    <td>{w.customer ? <Link href={`/musteriler/${w.customer.id}`}>{w.customer.name}</Link> : `${w.warehouse.name} → ${w.toWarehouse?.name ?? ""}`}</td>
                    <td><span className={`badge ${WAYBILL_BADGE[w.status] ?? ""}`}>{WAYBILL_STATUS[w.status] ?? w.status}</span></td>
                    <td className="small">{INVOICE_TARGET[w.type as WaybillType] && !w.cancelledAt ? INVOICE_STATE[st] : "—"}</td>
                    <td className="c"><a href={`/irsaliye-pdf/${w.id}/indir`} title="PDF indir"><FileDown size={16} /></a></td>
                  </tr>
                );
              })}
            </Table>
          </form>
        )}
      </Card>
    </>
  );
}
