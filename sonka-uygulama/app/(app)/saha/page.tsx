import Link from "next/link";
import { InstallmentSelect } from "@/components/installments";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, showPhone, tl } from "@/lib/format";
import { PageHead, Card } from "@/components/ui";
import { Submit } from "@/components/client";
import { collectReceivable } from "@/app/actions/workorders";
import { SahaApp } from "./saha-app";
import { getSetting } from "@/lib/settings";

export default async function Saha() {
  const me = await requirePerm("workorders.own");
  if (!can(me, "staff.technician")) return <><PageHead title="Saha ekranı" /><Card><p>Saha ekranı yalnız saha personeli (teknisyen) içindir. Rolünüze "Saha personeli" yetkisi eklenirse açılır.</p></Card></>;
  // Alacaklardan tahsilata gönderilen kapalı işler (çevrimiçi gösterilir)
  const due = await db.workOrder.findMany({
    where: { collectorId: me.id, status: { in: ["DONE", "COMPLETED"] } },
    select: { id: true, orderNo: true, totalAmount: true, customer: { select: { name: true, phone: true } }, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } },
    orderBy: { orderNo: "asc" },
  });
  const pbx = can(me, "pbx.clickToCall") && (await db.pbxSetting.count({ where: { isActive: true } })) > 0;
  const rows = due.map((w) => ({ ...w, rem: Math.round((n(w.totalAmount) - w.payments.reduce((a, p) => a + n(p.amount), 0)) * 100) / 100 })).filter((w) => w.rem > 0.009);
  const [poses, banks] = rows.length ? await Promise.all([db.posDevice.findMany({ orderBy: { name: "asc" } }), db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, orderBy: { name: "asc" } })]) : [[], []];
  return (
    <>
      <PageHead title="Saha" sub="İnternet olmasa da işlerinizi görür ve kapatırsınız; bağlantı gelince otomatik gönderilir." />
      {rows.length ? (
        <Card title={`Tahsilat bekleyenler (${rows.length})`}>
          {rows.map((w) => (
            <form key={w.id} action={collectReceivable} className="form-grid" style={{ borderBottom: "1px solid var(--line, #eee)", paddingBottom: 10, marginBottom: 10 }}>
              <input type="hidden" name="id" value={w.id} />
              <div className="wide"><Link href={`/is-emirleri/${w.id}`}><b>#{w.orderNo}</b></Link> · {w.customer.name}{w.customer.phone ? <> · <a href={`tel:0${w.customer.phone}`}>{showPhone(w.customer.phone)}</a></> : null} · kalan <b>{tl(w.rem)}</b></div>
              <label className="f">Alınan tutar<input name="amount" type="number" step="0.01" min="0.01" max={w.rem} defaultValue={w.rem} required /></label>
              <label className="f">Ödeme<select name="paymentMethod" defaultValue="CASH"><option value="CASH">Nakit</option><option value="CARD">Kredi kartı</option><option value="TRANSFER">Havale / EFT</option><option value="OTHER">Diğer (açıklamaya yazın)</option></select></label>
              <label className="f">POS cihazı (kartta)<select name="posDeviceId" defaultValue=""><option value="">—</option>{poses.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><InstallmentSelect />
              <label className="f">Banka (havalede)<select name="bankId" defaultValue=""><option value="">—</option>{banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
              <label className="f wide">Açıklama<input name="note" /></label>
              <div className="wide"><Submit className="primary">Tahsilatı kaydet</Submit></div>
            </form>
          ))}
        </Card>
      ) : null}
      <SahaApp pbx={pbx} maxPhotos={Math.min(20, Math.max(1, Number(await getSetting<number>("woMaxPhotos", 4)) || 4))} />
    </>
  );
}
