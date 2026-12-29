import Link from "next/link";
import { db } from "@/lib/db";
import { n, showPhone, tl } from "@/lib/format";
import { Card } from "@/components/ui";
import { Submit } from "@/components/client";
import { BankPick } from "@/components/bank-pick";
import { payBanks } from "@/lib/bank";
import { collectReceivable } from "@/app/actions/workorders";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

/** Alacaklardan tahsilata gönderilen kapalı işler (teknisyenin ana sayfasında). İnternetsizken: Tahsilat ekranı. */
export async function CollectDueCard({ userId }: { userId: string }) {
  const due = await db.workOrder.findMany({
    where: { collectorId: userId, status: { in: ["DONE", "COMPLETED"] } },
    select: { id: true, orderNo: true, totalAmount: true, customer: { select: { name: true, phone: true } }, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } },
    orderBy: { orderNo: "asc" },
  });
  const rows = due.map((w) => ({ ...w, rem: Math.round((n(w.totalAmount) - w.payments.reduce((a, p) => a + n(p.amount), 0)) * 100) / 100 })).filter((w) => w.rem > 0.009);
  if (!rows.length) return null;
  const banks = await payBanks();
  return (
    <Card title={`Tahsilat bekleyenler (${rows.length})`}>
      {rows.map((w) => (
        <KeepForm key={w.id} action={collectReceivable} data-offline="woCollect" data-offline-summary={`#${w.orderNo} ${w.customer.name}`} className="form-grid" style={{ borderBottom: "1px solid var(--line, #eee)", paddingBottom: 10, marginBottom: 10 }}>
          <input type="hidden" name="id" value={w.id} />
          <div className="wide"><Link href={`/is-emirleri/${w.id}`}><b>#{w.orderNo}</b></Link> · {w.customer.name}{w.customer.phone ? <> · <a href={`tel:0${w.customer.phone}`}>{showPhone(w.customer.phone)}</a></> : null} · kalan <b>{tl(w.rem)}</b></div>
          <label className="f">Alınan tutar<NumInput kind="money" name="amount" min="0.01" max={w.rem} defaultValue={w.rem} required /></label>
          <label className="f">Ödeme<select name="paymentMethod" defaultValue="CASH"><option value="CASH">Nakit</option><option value="CARD">Kredi kartı</option><option value="TRANSFER">Havale / EFT</option><option value="OTHER">Diğer (açıklamaya yazın)</option></select></label>
          <BankPick banks={banks} canAdd={false} />
          <label className="f wide">Açıklama<input name="note" /></label>
          <div className="wide"><Submit className="primary">Tahsilatı kaydet</Submit></div>
        </KeepForm>
      ))}
    </Card>
  );
}
