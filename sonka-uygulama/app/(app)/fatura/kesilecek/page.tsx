import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, WoBadge } from "@/components/ui";
import { Submit, SelectionSummary } from "@/components/client";
import { tl, n } from "@/lib/format";
import { turkcell, asLines } from "@/lib/invoice";
import { setInvoiceRequired } from "@/app/actions/workorders";
import { EVENT } from "@/lib/wo";
import { setSaleInvoiceFlag } from "@/app/actions/invoices";
import { FaturaNav, TurkcellWarn } from "../nav";

export default async function Kesilecek({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requirePerm("invoice.mark", "invoice.view", "invoice.draft", "invoice.issue");
  const { q } = await searchParams;
  const term = (q ?? "").trim();
  const num = /^\d+$/.test(term) ? Number(term) : null;
  const [tc, wos, sales, drafts] = await Promise.all([
    turkcell(),
    db.workOrder.findMany({
      where: { invoiceStatus: "PENDING", status: { not: "CANCELLED" }, ...(term ? { OR: [...(num ? [{ orderNo: num }] : []), { customer: { name: { contains: term, mode: "insensitive" as const } } }, { service: { name: { contains: term, mode: "insensitive" as const } } }] } : {}) },
      include: { customer: { select: { id: true, name: true } }, service: { select: { name: true } }, history: { where: { type: EVENT.INVOICE }, orderBy: { createdAt: "desc" }, take: 1, include: { user: { select: { name: true } } } } },
      orderBy: { orderNo: "desc" },
    }),
    db.sale.findMany({
      where: { invoiceStatus: "PENDING", cancelledAt: null, ...(term ? { OR: [...(num ? [{ saleNo: num }] : []), { customer: { name: { contains: term, mode: "insensitive" as const } } }] } : {}) },
      include: { customer: { select: { id: true, name: true } }, lines: { include: { product: { select: { name: true } } } } },
      orderBy: { saleNo: "desc" },
    }),
    db.invoice.findMany({ where: { status: "DRAFT", docType: null }, select: { id: true, workOrderIds: true, lines: true } }),
  ]);
  const saleMarks = sales.length ? await db.auditLog.findMany({
    where: { entityType: "Sale", entityId: { in: sales.map((s) => s.id) }, entityLabel: { endsWith: "fatura kesilecek" } },
    orderBy: { createdAt: "desc" }, select: { entityId: true, user: { select: { name: true } } },
  }) : [];
  const saleMarker = (id: string) => saleMarks.find((m) => m.entityId === id)?.user?.name ?? "—";
  const draftFor = (ref: string) => drafts.find((d) => (ref.startsWith("WO:") ? d.workOrderIds.includes(ref.slice(3)) : asLines(d.lines).some((l) => l.source === ref)))?.id;
  const total = wos.reduce((a, w) => a + n(w.totalAmount), 0) + sales.reduce((a, s) => a + n(s.total), 0);
  const canDraft = can(me, "invoice.draft", "invoice.issue"), canMark = can(me, "invoice.mark", "invoice.manual", "invoice.issue");
  return (
    <>
      <PageHead title="Fatura kesilecekler" sub="İş emirleri ve mağaza satışlarında faturalanacak işaretlenenler; tek tek ya da aynı müşterinin işleri / satışları seçilip tek faturada kesilebilir." />
      <FaturaNav active="/fatura/kesilecek" />
      <TurkcellWarn tc={tc} />
      <Card>
        <div className="row-between">
          <form className="inline" action="/fatura/kesilecek"><input name="q" defaultValue={q} placeholder="İş no, müşteri, iş…" /><button>Ara</button></form>
          <span className="small muted">{wos.length + sales.length} iş · {tl(total)}</span>
        </div>
        {!wos.length && !sales.length ? <Empty>İş emrinde &quot;+ Fatura&quot;, mağaza satışında &quot;Fatura kesilecek&quot; ile işaretlenenler burada listelenir.</Empty> : (
          <>
            <form id="sec" action="/fatura/yeni" />
            <Table head={["İş emri / satış", "Müşteri", "İş", "Durum", "Tutar", "İşaretleyen", "", ""]}>
              {wos.map((w) => {
                const d = draftFor(`WO:${w.id}`);
                return (
                  <tr key={w.id}>
                    <td><Link href={`/is-emirleri/${w.id}`}>İş #{w.orderNo}</Link></td>
                    <td><Link href={`/musteriler/${w.customer.id}`}>{w.customer.name}</Link></td>
                    <td>{w.service.name}</td>
                    <td><WoBadge status={w.status} /></td>
                    <td className="r">{tl(w.totalAmount)}</td>
                    <td className="small">{w.history[0]?.user?.name ?? "—"}</td>
                    <td className="actions">
                      {canDraft ? (d ? <Link className="btn sm" href={`/fatura/${d}`}>Taslağı aç</Link> : <Link className="btn sm primary" href={`/fatura/yeni?is=${w.id}`}>Fatura kes</Link>) : null}
                      {canMark ? <form action={setInvoiceRequired}><input type="hidden" name="id" value={w.id} /><input type="hidden" name="flag" value="NONE" /><Submit className="sm">Faturalanmayacak</Submit></form> : null}
                    </td>
                    <td>{canDraft && !d ? <input type="checkbox" form="sec" name="is" value={w.id} data-amount={n(w.totalAmount)} aria-label="Seç" /> : null}</td>
                  </tr>
                );
              })}
              {sales.map((s) => {
                const d = draftFor(`SALE:${s.id}`);
                return (
                  <tr key={s.id}>
                    <td><Link href={`/satis/${s.id}`}>Satış #{s.saleNo}</Link></td>
                    <td>{s.customer ? <Link href={`/musteriler/${s.customer.id}`}>{s.customer.name}</Link> : <span className="muted">Perakende</span>}</td>
                    <td className="small">{s.lines.map((l) => l.product?.name ?? l.name).join(", ")}</td>
                    <td>Mağaza satışı</td>
                    <td className="r">{tl(s.total)}</td>
                    <td className="small">{saleMarker(s.id)}</td>
                    <td className="actions">
                      {canDraft ? (d ? <Link className="btn sm" href={`/fatura/${d}`}>Taslağı aç</Link> : <Link className="btn sm primary" href={`/fatura/yeni?satis=${s.id}`}>Fatura kes</Link>) : null}
                      {canMark ? <form action={setSaleInvoiceFlag}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="flag" value="NONE" /><Submit className="sm">Faturalanmayacak</Submit></form> : null}
                    </td>
                    <td>{canDraft && !d ? <input type="checkbox" form="sec" name="satis" value={s.id} data-amount={n(s.total)} aria-label="Seç" /> : null}</td>
                  </tr>
                );
              })}
            </Table>
            {canDraft ? <div className="actions" style={{ marginTop: 8 }}><button className="btn" form="sec">Seçilenleri faturalandır</button><SelectionSummary form="sec" /><span className="small muted">Yalnız aynı müşterinin işleri birleşir.</span></div> : null}
          </>
        )}
      </Card>
    </>
  );
}
