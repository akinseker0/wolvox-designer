import Link from "next/link";
import { d, tl } from "@/lib/format";
import { partnerDue, requirePartner } from "@/lib/partnerPortal";
import { PageHead, Card, Table, Empty, PAY_METHOD } from "@/components/ui";
import { Submit } from "@/components/client";
import { partnerMarkCollected } from "@/app/actions/partnerPortal";
import { KeepForm } from "@/components/keep-form";

export default async function OrtakTahsilat() {
  const { partner } = await requirePartner();
  const due = await partnerDue(partner.id);
  const total = due.reduce((s, w) => s + w.remaining, 0);
  return (
    <>
      <PageHead title="Tahsilat" sub="Yapılan servislerde müşteriden kalan tutar size aittir. Ödemeyi aldığınızda satırda ödeme şeklini seçip Ödeme alındı deyin." />
      <Card title={`Tahsil etmeniz gerekenler (${due.length}) · ${tl(total)}`}>
        {due.length ? (
          <Table head={["Servis no", "Tarih", "Müşteri", "Servis türü", "Tutar", "Alınan", "Kalan", "Ödeme alındı"]}>
            {due.map((w) => (
              <tr key={w.id}>
                <td><Link href={`/ortak/isler/${w.id}`}>{w.orderNo}</Link></td><td>{d(w.doneAt)}</td><td>{w.customer.name}{w.customer.phone ? <div className="small muted">{w.customer.phone}</div> : null}</td><td>{w.service.name}</td>
                <td className="r">{tl(w.totalAmount)}</td><td className="r">{tl(w.paid)}</td><td className="r"><b>{tl(w.remaining)}</b>{w.remainderMethod ? <div className="small muted">{PAY_METHOD[w.remainderMethod]}</div> : null}</td>
                <td>
                  <KeepForm action={partnerMarkCollected} className="inline">
                    <input type="hidden" name="id" value={w.id} />
                    <select name="paymentMethod" defaultValue={w.remainderMethod === "CARD" ? "CARD" : w.remainderMethod === "CASH" ? "CASH" : "TRANSFER"}><option value="CASH">Nakit</option><option value="CARD">Kredi kartı</option><option value="TRANSFER">Havale / EFT</option></select>
                    <Submit className="sm primary" confirm={`#${w.orderNo} için ${tl(w.remaining)} ödeme alındı olarak kaydedilsin mi? Geri almak için firmayı aramanız gerekir.`}>Ödeme alındı</Submit>
                  </KeepForm>
                </td>
              </tr>
            ))}
          </Table>
        ) : <Empty>Tahsil etmeniz gereken servis yok.</Empty>}
      </Card>
    </>
  );
}
