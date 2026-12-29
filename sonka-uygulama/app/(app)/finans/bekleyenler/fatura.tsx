import Link from "next/link";
import { can } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, Table, Empty, WoBadge } from "@/components/ui";
import { Submit, SelectionSummary } from "@/components/client";
import { tl, n } from "@/lib/format";
import { turkcell, asLines } from "@/lib/invoice";
import { setInvoiceRequired } from "@/app/actions/workorders";
import { EVENT } from "@/lib/wo";
import { setSaleInvoiceFlag } from "@/app/actions/invoices";
import { TurkcellWarn } from "@/app/(app)/fatura/nav";
import type { CurrentUser } from "@/lib/auth";
import { jl } from "@/lib/jsonList";
import { KeepForm } from "@/components/keep-form";

/** Bekleyenler > Faturası kesilmeyenler: biten işler ve müşterili mağaza satışları, fatura kesilene kadar burada durur. */
export async function FaturaBekleyenler({ me, q }: { me: CurrentUser; q?: string }) {
  const term = (q ?? "").trim();
  const num = /^\d+$/.test(term) ? Number(term) : null;
  const [tc, wos, sales, drafts] = await Promise.all([
    turkcell(),
    db.workOrder.findMany({
      where: { invoiceStatus: "PENDING", status: { not: "CANCELLED" }, ...(term ? { OR: [...(num ? [{ orderNo: num }] : []), { customer: { name: { contains: term } } }, { service: { name: { contains: term } } }] } : {}) },
      include: { customer: { select: { id: true, name: true } }, service: { select: { name: true } }, history: { where: { type: EVENT.INVOICE }, orderBy: { createdAt: "desc" }, take: 1, include: { user: { select: { name: true } } } } },
      orderBy: { orderNo: "desc" },
    }),
    db.sale.findMany({
      where: { invoiceStatus: "PENDING", cancelledAt: null, ...(term ? { OR: [...(num ? [{ saleNo: num }] : []), { customer: { name: { contains: term } } }] } : {}) },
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
  const draftFor = (ref: string) => drafts.find((d) => (ref.startsWith("WO:") ? jl(d.workOrderIds).includes(ref.slice(3)) : asLines(d.lines).some((l) => l.source === ref)))?.id;
  const total = wos.reduce((a, w) => a + n(w.totalAmount), 0) + sales.reduce((a, s) => a + n(s.total), 0);
  const canDraft = can(me, "invoice.draft", "invoice.issue"), canMark = can(me, "invoice.mark", "invoice.manual", "invoice.issue");
  return (
    <>
      <TurkcellWarn tc={tc} />
      <Card>
        <div className="row-between">
          <form className="inline" action="/finans/bekleyenler"><input type="hidden" name="sekme" value="fatura" /><input name="q" defaultValue={q} placeholder="Servis no, müşteri, servis…" /><button>Ara</button></form>
          <span className="small muted">{wos.length + sales.length} servis · {tl(total)}</span>
        </div>
        {!wos.length && !sales.length ? <Empty>Faturası kesilmemiş servis ya da satış yok. Biten servis ve müşterili mağaza satışı, faturası kesilene kadar burada durur.</Empty> : (
          <>
            <form id="sec" action="/fatura/yeni" />
            <Table head={["Servis / satış", "Müşteri", "Servis", "Durum", "Tutar", "Ekleyen", "", ""]}>
              {wos.map((w) => {
                const d = draftFor(`WO:${w.id}`);
                return (
                  <tr key={w.id}>
                    <td><Link href={`/is-emirleri/${w.id}`}>Servis #{w.orderNo}</Link></td>
                    <td><Link href={`/musteriler/${w.customer.id}`}>{w.customer.name}</Link></td>
                    <td>{w.service.name}</td>
                    <td><WoBadge status={w.status} /></td>
                    <td className="r">{tl(w.totalAmount)}</td>
                    <td className="small">{w.history[0]?.user?.name ?? "—"}</td>
                    <td><div className="actions">
                      {canDraft ? (d ? <Link className="btn sm" href={`/fatura/${d}`}>Taslağı aç</Link> : <Link className="btn sm" href={`/fatura/yeni?is=${w.id}`}>Faturalandır</Link>) : null}
                      {canMark ? <KeepForm action={setInvoiceRequired}><input type="hidden" name="id" value={w.id} /><input type="hidden" name="flag" value="NONE" /><Submit className="sm">Faturalanmayacak</Submit></KeepForm> : null}
                    </div></td>
                    <td>{canDraft && !d ? <input type="checkbox" form="sec" name="is" value={w.id} data-amount={n(w.totalAmount)} aria-label="Seç" /> : null}</td>
                  </tr>
                );
              })}
              {sales.map((s) => {
                const d = draftFor(`SALE:${s.id}`);
                return (
                  <tr key={s.id}>
                    <td><Link href={`/satis/${s.id}`}>Satış #{s.saleNo}</Link></td>
                    <td>{s.customer ? <Link href={`/musteriler/${s.customer.id}`}>{s.customer.name}</Link> : <span className="muted">Müşteri seçilmedi</span>}</td>
                    <td className="small">{s.lines.map((l) => l.product?.name ?? l.name).join(", ")}</td>
                    <td>Mağaza satışı</td>
                    <td className="r">{tl(s.total)}</td>
                    <td className="small">{saleMarker(s.id)}</td>
                    <td><div className="actions">
                      {canDraft ? (d ? <Link className="btn sm" href={`/fatura/${d}`}>Taslağı aç</Link> : <Link className="btn sm" href={`/fatura/yeni?satis=${s.id}`}>Faturalandır</Link>) : null}
                      {canMark ? <KeepForm action={setSaleInvoiceFlag}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="flag" value="NONE" /><Submit className="sm">Faturalanmayacak</Submit></KeepForm> : null}
                    </div></td>
                    <td>{canDraft && !d ? <input type="checkbox" form="sec" name="satis" value={s.id} data-amount={n(s.total)} aria-label="Seç" /> : null}</td>
                  </tr>
                );
              })}
            </Table>
            {canDraft ? <div className="actions" style={{ marginTop: 8 }}><button className="btn" form="sec">Seçilenleri faturalandır</button><SelectionSummary form="sec" /><span className="small muted">Yalnız aynı müşterinin servisleri birleşir.</span></div> : null}
          </>
        )}
      </Card>
    </>
  );
}
