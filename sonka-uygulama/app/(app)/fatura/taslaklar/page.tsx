import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { money } from "@/lib/format";
import { asLines, totalsOf } from "@/lib/invoice";
import { deleteInvoiceDraft } from "@/app/actions/invoices";
import { FaturaNav } from "../nav";
import { jl } from "@/lib/jsonList";
import { KeepForm } from "@/components/keep-form";

export default async function Taslaklar() {
  const me = await requirePerm("invoice.draft", "invoice.issue");
  const rows = await db.invoice.findMany({ where: { status: "DRAFT", docType: null }, orderBy: { updatedAt: "desc" } });
  const [users, wos, sales] = await Promise.all([
    db.user.findMany({ where: { id: { in: rows.map((r) => r.createdById).filter((x): x is string => !!x) } }, select: { id: true, name: true } }),
    db.workOrder.findMany({ where: { id: { in: rows.flatMap((r) => jl(r.workOrderIds)) } }, select: { id: true, orderNo: true } }),
    db.sale.findMany({ where: { id: { in: rows.flatMap((r) => asLines(r.lines).map((l) => l.source ?? "").filter((s) => s.startsWith("SALE:")).map((s) => s.slice(5))) } }, select: { id: true, saleNo: true } }),
  ]);
  return (
    <>
      <PageHead title="Taslak faturalar" sub="Kaydedilmiş ama henüz kesilmemiş faturalar. Açıp kontrol edin, doğruysa 'Faturayı kes'." />
      <FaturaNav active="/fatura/taslaklar" />
      <Card>
        {!rows.length ? <Empty>Taslak yok.</Empty> : (
          <Table head={["Alıcı", "Bağlı kayıt", "Tutar", "Hazırlayan", "Son değişiklik", ""]}>
            {rows.map((r) => {
              const refs = [...jl(r.workOrderIds).map((id) => wos.find((w) => w.id === id)).filter(Boolean).map((w) => <Link key={w!.id} href={`/is-emirleri/${w!.id}`}>Servis #{w!.orderNo}</Link>),
                ...[...new Set(asLines(r.lines).map((l) => l.source ?? ""))].filter((s) => s.startsWith("SALE:")).map((s) => sales.find((x) => x.id === s.slice(5))).filter(Boolean).map((s) => <Link key={s!.id} href={`/satis/${s!.id}`}>Satış #{s!.saleNo}</Link>)];
              return (
                <tr key={r.id}>
                  <td>{r.buyerName}</td>
                  <td className="small">{refs.length ? refs.reduce<React.ReactNode[]>((a, x, i) => (i ? [...a, ", ", x] : [x]), []) : "—"}</td>
                  <td className="r">{money(totalsOf(r.totals).total, r.currency)}</td>
                  <td>{users.find((u) => u.id === r.createdById)?.name ?? "—"}</td>
                  <td className="small">{r.updatedAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })}</td>
                  <td><div className="actions"><Link className="btn sm" href={`/fatura/${r.id}`}>Aç</Link>{can(me, "invoice.draft", "invoice.issue") ? <KeepForm action={deleteInvoiceDraft}><input type="hidden" name="id" value={r.id} /><Submit className="sm danger" confirm="Taslak silinsin mi?">Sil</Submit></KeepForm> : null}</div></td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
