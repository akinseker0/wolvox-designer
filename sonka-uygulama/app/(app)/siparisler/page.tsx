import Link from "next/link";
import { FileDown } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { tl, money } from "@/lib/format";
import { ORDER_STATUS, ORDER_BADGE, remainingQty } from "@/lib/order";
import { orderInclude, orderTotals, orderTotalTl } from "@/lib/orderData";

/** [MÜŞTERİ 8c.6-7] Görünümler: açık, geciken (teslim tarihi geçmiş ve kalan var), kısmi, tamamlanan, iptal. */
const VIEWS: Record<string, string> = { acik: "Açık", geciken: "Geciken", kismi: "Kısmi teslim", tamam: "Tamamlanan", iptal: "İptal", "": "Tümü" };

export default async function Siparisler({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("orders.manage");
  const sp = await searchParams;
  const view = sp.g !== undefined && sp.g in VIEWS ? sp.g : "acik";
  const term = sp.q?.trim() ?? "";
  const now = new Date();
  const viewWhere: Prisma.SalesOrderWhereInput =
    view === "acik" ? { status: { in: ["ACIK", "KISMI"] } }
    : view === "geciken" ? { status: { in: ["ACIK", "KISMI"] }, deliveryDate: { lt: now } }
    : view === "kismi" ? { status: "KISMI" }
    : view === "tamam" ? { status: "TAMAMLANDI" }
    : view === "iptal" ? { status: "IPTAL" }
    : {};
  const where: Prisma.SalesOrderWhereInput = { AND: [viewWhere, term ? { OR: [{ docNo: { contains: term, mode: "insensitive" } }, { customer: { name: { contains: term, mode: "insensitive" } } }, { lines: { some: { name: { contains: term, mode: "insensitive" } } } }] } : {}] };
  const os = await db.salesOrder.findMany({ where, include: orderInclude, orderBy: [{ date: "desc" }, { docNo: "desc" }], take: 300 });
  const sum = os.reduce((a, o) => a + orderTotalTl(o), 0);
  const href = (g: string) => `/siparisler?${new URLSearchParams({ g, ...(term ? { q: term } : {}) })}`;
  return (
    <>
      <PageHead title="Satış siparişleri" sub="Müşteri siparişi; ürünler stokta ayrılır, parça parça faturalanır ve üretime aktarılır.">
        <Link className="btn primary" href="/siparisler/yeni">Satış siparişi aç</Link>
      </PageHead>
      <div className="tabs">{Object.entries(VIEWS).map(([k, v]) => <Link key={k} href={href(k)} className={view === k ? "on" : ""}>{v}</Link>)}</div>
      <Card>
        <form className="inline filters">
          <input type="hidden" name="g" value={view} />
          <input name="q" defaultValue={term} placeholder="Sipariş no, müşteri, ürün" style={{ minWidth: 260 }} />
          <button>Süz</button>
        </form>
        {!os.length ? <Empty>Bu görünümde sipariş yok.</Empty> : (
          <>
            <p className="small muted">{os.length} sipariş · TL karşılığı toplam {tl(sum)}</p>
            <Table head={["Sipariş no", "Tarih", "Müşteri", "Teslim", "Toplam", "Kalan kalem", "Durum", ""]}>
              {os.map((o) => {
                const left = o.lines.filter((l) => remainingQty(l) > 0).length;
                const late = o.deliveryDate && o.deliveryDate < now && left > 0 && !o.cancelledAt;
                return (
                  <tr key={o.id}>
                    <td><Link href={`/siparisler/${o.id}`}>{o.docNo}</Link></td>
                    <td>{o.date.toLocaleDateString("tr-TR")}</td>
                    <td><Link href={`/musteriler/${o.customer.id}`}>{o.customer.name}</Link></td>
                    <td>{o.deliveryDate ? o.deliveryDate.toLocaleDateString("tr-TR") : "—"}{late ? <div><span className="badge b-bad">Gecikti</span></div> : null}</td>
                    <td className="r">{money(orderTotals(o).total, o.currency)}{o.currency !== "TRY" ? <div className="small muted">{tl(orderTotalTl(o))}</div> : null}</td>
                    <td className="r">{left} / {o.lines.length}</td>
                    <td><span className={`badge ${ORDER_BADGE[o.status] ?? ""}`}>{ORDER_STATUS[o.status] ?? o.status}</span></td>
                    <td className="c"><a href={`/siparis-pdf/${o.id}/indir`} title="PDF indir"><FileDown size={16} /></a></td>
                  </tr>
                );
              })}
            </Table>
          </>
        )}
      </Card>
    </>
  );
}
