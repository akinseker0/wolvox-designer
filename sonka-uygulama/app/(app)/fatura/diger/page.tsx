import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { tl } from "@/lib/format";
import { FaturaNav } from "../nav";

export default async function Diger() {
  await requirePerm("invoice.view", "invoice.manual", "invoice.issue");
  const [waiting, wos, sales] = await Promise.all([
    db.workOrder.findMany({ where: { invoiceStatus: "SENT" }, include: { customer: { select: { id: true, name: true } } }, orderBy: { orderNo: "desc" } }),
    db.workOrder.findMany({ where: { invoiceStatus: "ISSUED", externalInvoiceNo: { not: null }, NOT: { externalInvoiceNo: { startsWith: "TST" } } }, include: { customer: { select: { id: true, name: true } } }, orderBy: { orderNo: "desc" }, take: 300 }),
    db.sale.findMany({ where: { invoiceStatus: "ISSUED", externalInvoiceNo: { not: null }, NOT: { externalInvoiceNo: { startsWith: "TST" } } }, include: { customer: { select: { id: true, name: true } } }, orderBy: { saleNo: "desc" }, take: 300 }),
  ]);
  return (
    <>
      <PageHead title="Elle / Ödeal ile kesilenler" sub="e-Fatura entegratörü dışında faturalanan servisler: fatura no elle girilenler ve Ödeal POS cihazında kesilenler." />
      <FaturaNav active="/fatura/diger" />
      {waiting.length ? (
        <Card title="Ödeal onayı bekleyenler">
          <Table head={["Servis", "Müşteri", "Tutar"]}>{waiting.map((w) => <tr key={w.id}><td><Link href={`/is-emirleri/${w.id}`}>#{w.orderNo}</Link></td><td>{w.customer.name}</td><td className="r">{tl(w.totalAmount)}</td></tr>)}</Table>
        </Card>
      ) : null}
      <Card>
        {!wos.length && !sales.length ? <Empty>Elle ya da Ödeal ile faturalanmış servis yok.</Empty> : (
          <Table head={["Servis / satış", "Müşteri", "Fatura no", "Tutar"]}>
            {wos.map((w) => <tr key={w.id}><td><Link href={`/is-emirleri/${w.id}`}>Servis #{w.orderNo}</Link></td><td><Link href={`/musteriler/${w.customer.id}`}>{w.customer.name}</Link></td><td>{w.externalInvoiceNo}</td><td className="r">{tl(w.totalAmount)}</td></tr>)}
            {sales.map((s) => <tr key={s.id}><td><Link href={`/satis/${s.id}`}>Satış #{s.saleNo}</Link></td><td>{s.customer?.name ?? "Müşteri seçilmedi"}</td><td>{s.externalInvoiceNo}</td><td className="r">{tl(s.total)}</td></tr>)}
          </Table>
        )}
      </Card>
    </>
  );
}
