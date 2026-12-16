import Link from "next/link";
import { InstallmentSelect } from "@/components/installments";
import { notFound } from "next/navigation";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Stat, PAY_METHOD, WoBadge } from "@/components/ui";
import { Submit } from "@/components/client";
import { tl, n, isoDate, showPhone } from "@/lib/format";
import { technicians } from "@/lib/wo";
import { contractView, parseItems, fmtDate, RENTAL_STATUS, INST_STATUS, INST_BADGE } from "@/lib/rental";
import { collectRental, deleteRentalPayment, extendRental, closeRental, deleteRental, updateRental, openRentalMaintenance } from "@/app/actions/rentals";
import { RentalItems } from "../items";

export default async function KiralamaDetay({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requirePerm("rentals.manage", "rentals.close");
  const { id } = await params;
  const sp = await searchParams;
  const c = await db.rentalContract.findUnique({
    where: { id },
    include: {
      customer: { include: { addresses: { where: { isPrimary: true }, take: 1 } } },
      installments: { orderBy: { dueDate: "asc" } },
      payments: { orderBy: { paidAt: "desc" } },
      workOrders: { select: { id: true, orderNo: true, status: true, scheduledAt: true, doneAt: true, technician: { select: { name: true } } }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!c) notFound();
  const [poses, banks, services, techs, products] = await Promise.all([
    db.posDevice.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, currency: "TRY" }, select: { id: true, name: true }, orderBy: [{ isDefault: "desc" }, { name: "asc" }] }),
    db.service.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    technicians(),
    db.product.findMany({ where: { deletedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const v = contractView(c);
  const items = parseItems(c.items);
  const manage = can(me, "rentals.manage"), close = can(me, "rentals.close");
  const pick = v.inst.find((i) => i.id === sp.tahsil && i.state !== "ODENDI");
  const bakim = services.find((x) => x.name.toLocaleLowerCase("tr").includes("bakım")) ?? services[0];
  const activePays = c.payments.filter((p) => !p.reversedAt);
  const addr = c.customer.addresses[0];
  return (
    <>
      <PageHead title={`Kiralama sözleşmesi #${c.contractNo}`} sub={<><Link href={`/musteriler/${c.customer.id}`}>{c.customer.name}</Link> · {showPhone(c.customer.phone)} · <span className={`badge ${c.status === "ACTIVE" ? "b-COMPLETED" : "b-CANCELLED"}`}>{RENTAL_STATUS[c.status]}</span></>}>
        <Link className="btn" href="/kiralama">Sözleşmeler</Link>
      </PageHead>
      {c.status !== "ACTIVE" && c.endedAt ? <div className="flash err">{RENTAL_STATUS[c.status]}: {fmtDate(c.endedAt)}</div> : null}
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat label="Aylık kira" value={tl(c.monthlyAmount)} color="blue" />
        <Stat label={`Ödenen (toplam ${tl(v.total)})`} value={tl(v.paid)} color="green" />
        <Stat label="Geciken" value={tl(v.overdueSum)} color="red" />
        <Stat label="Sıradaki bakım" value={fmtDate(v.maint)} color="orange" />
      </div>
      <div className="quote-view qv-side-w">
        <div>
          <Card title="Sözleşme">
            <div className="grid g2 small">
              <div>Başlangıç: <b>{fmtDate(c.startDate)}</b></div>
              <div>Bitiş: <b>{fmtDate(v.end)}</b> ({c.months} ay)</div>
              <div>Ödeme günü: <b>Her ayın {c.paymentDay}. günü</b></div>
              <div>Depozito: <b>{c.deposit ? tl(c.deposit) : "—"}</b></div>
              <div>Bakım aralığı: <b>{c.maintenanceMonths ? `${c.maintenanceMonths} ayda bir` : "Yok"}</b></div>
              <div>Adres: <b>{addr ? [addr.district, addr.city].filter(Boolean).join(" / ") || "Kayıtlı" : "Yok"}</b></div>
            </div>
            <Table head={["Ürün", "Seri no", "Adet"]}>
              {items.map((i, k) => <tr key={k}><td>{i.name}</td><td>{i.serialNo ?? "—"}</td><td className="r">{i.qty}</td></tr>)}
            </Table>
            {c.notes ? <p className="small"><b>Not:</b> {c.notes}</p> : null}
          </Card>
          <Card title="Taksitler">
            <Table head={["#", "Vade", "Tutar", "Ödenen", "Kalan", "Durum", ""]}>
              {v.inst.map((i, k) => (
                <tr key={i.id}>
                  <td>{k + 1}</td>
                  <td>{fmtDate(i.dueDate)}</td>
                  <td className="r">{tl(i.amount)}</td>
                  <td className="r">{tl(i.paid)}</td>
                  <td className="r">{tl(n(i.amount) - n(i.paid))}</td>
                  <td><span className={`badge ${INST_BADGE[i.state]}`}>{INST_STATUS[i.state]}</span></td>
                  <td>{close && i.state !== "ODENDI" ? <Link className="btn sm" href={`/kiralama/${c.id}?tahsil=${i.id}#tahsilat`}>Tahsil et</Link> : null}</td>
                </tr>
              ))}
            </Table>
          </Card>
          <Card title="Bakım iş emirleri">
            {c.workOrders.length ? (
              <Table head={["İş emri", "Durum", "Teknisyen", "Tarih"]}>
                {c.workOrders.map((w) => <tr key={w.id}><td><Link href={`/is-emirleri/${w.id}`}>#{w.orderNo}</Link></td><td><WoBadge status={w.status} /></td><td>{w.technician?.name ?? "—"}</td><td className="small">{fmtDate(w.doneAt ?? w.scheduledAt)}</td></tr>)}
              </Table>
            ) : <p className="small muted">Bakım iş emri açılmadı.</p>}
            {c.status === "ACTIVE" && manage && can(me, "workorders.create") ? (
              <form action={openRentalMaintenance} className="form-grid" style={{ marginTop: 10 }}>
                <input type="hidden" name="id" value={c.id} />
                <label className="f">Hizmet<select name="serviceId" defaultValue={bakim?.id}>{services.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
                <label className="f">Teknisyen<select name="technicianId" defaultValue=""><option value="">Merkez (atanmadı)</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
                <label className="f">Planlanan tarih<input type="date" name="scheduledAt" defaultValue={v.maint ? isoDate(v.maint) : ""} /></label>
                <div className="wide"><Submit>Bakım iş emri aç</Submit></div>
              </form>
            ) : null}
          </Card>
          {manage ? (
            <Card title="Sözleşmeyi düzenle">
              <form action={updateRental} className="form-grid">
                <input type="hidden" name="id" value={c.id} />
                <RentalItems products={products} initial={items.map((i) => ({ productId: i.productId ?? "", name: i.productId ? "" : i.name, serialNo: i.serialNo ?? "", qty: i.qty }))} />
                {c.status === "ACTIVE" ? <>
                  <label className="f">Başlangıç<input type="date" name="startDate" required defaultValue={isoDate(c.startDate)} /></label>
                  <label className="f">Süre (ay)<input type="number" name="months" min="1" max="240" required defaultValue={c.months} /></label>
                  <label className="f">Ödeme günü<input type="number" name="paymentDay" min="1" max="31" required defaultValue={c.paymentDay} /></label>
                  <label className="f">Aylık tutar (₺)<input type="number" name="monthlyAmount" step="0.01" min="0.01" required defaultValue={n(c.monthlyAmount)} /></label>
                </> : null}
                <label className="f">Depozito (₺)<input type="number" name="deposit" step="0.01" min="0" defaultValue={c.deposit ? n(c.deposit) : ""} /></label>
                <label className="f">Bakım aralığı (ay)<input type="number" name="maintenanceMonths" min="0" max="60" defaultValue={c.maintenanceMonths ?? ""} /></label>
                <label className="f wide">Not<textarea name="notes" rows={2} defaultValue={c.notes ?? ""} /></label>
                <p className="small muted wide">Başlangıç, süre, ödeme günü ya da aylık tutar değişirse hiç ödenmemiş taksitler yeni koşullarla yeniden yazılır; tahsilatı olan taksitler olduğu gibi kalır. Tahsilatı olan sözleşmenin başlangıcı değişmez.</p>
                <div className="wide"><Submit>Kaydet</Submit></div>
              </form>
            </Card>
          ) : null}
        </div>
        <div>
          <Card title="Tahsilat" id="tahsilat">
            {close && v.rest > 0.009 ? (
              <form action={collectRental} className="form-grid">
                <input type="hidden" name="id" value={c.id} />
                {pick ? <input type="hidden" name="installmentId" value={pick.id} /> : null}
                <p className="small wide">{pick ? <>Önce <b>{fmtDate(pick.dueDate)}</b> vadeli taksite, artanı en eski ödenmemiş taksitlere yazılır.</> : "Tutar en eski ödenmemiş taksitten başlayarak dağıtılır."}</p>
                <label className="f">Tutar<input type="number" name="amount" step="0.01" min="0.01" max={Math.round(v.rest * 100) / 100} defaultValue={pick ? n(pick.amount) - n(pick.paid) : v.next ? n(v.next.amount) - n(v.next.paid) : ""} required /></label>
                <label className="f">Tarih<input type="date" name="paidAt" defaultValue={isoDate(new Date())} /></label>
                <label className="f">Ödeme<select name="method" defaultValue="CASH"><option value="CASH">Nakit (merkez kasa)</option>{poses.length ? <option value="CARD">Kredi kartı</option> : null}{banks.length ? <option value="TRANSFER">Havale / EFT</option> : null}</select></label>
                {poses.length ? <label className="f">POS (kartta)<select name="posDeviceId">{poses.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label> : null}
                {poses.length ? <InstallmentSelect /> : null}
                {banks.length ? <label className="f">Banka (havalede)<select name="bankId">{banks.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label> : null}
                <div className="wide"><Submit>Tahsilat al</Submit></div>
              </form>
            ) : <p className="small muted">{v.rest > 0.009 ? "Tahsilat yetkiniz yok." : "Ödenmemiş taksit yok."}</p>}
            {c.payments.length ? (
              <Table head={["Tarih", "Ödeme", "Tutar", ""]}>
                {c.payments.map((p) => (
                  <tr key={p.id} className={p.reversedAt ? "muted" : ""}>
                    <td className="small">{fmtDate(p.paidAt)}</td>
                    <td>{PAY_METHOD[p.method]}{p.reversedAt ? " (geri alındı)" : ""}</td>
                    <td className="r">{tl(p.amount)}</td>
                    <td>{close && !p.reversedAt ? <form action={deleteRentalPayment}><input type="hidden" name="id" value={p.id} /><Submit className="sm danger" confirm="Bu tahsilat geri alınsın mı? Taksitler yeniden ödenmemiş olur, tutar kasadan / bankadan düşülür.">Sil</Submit></form> : null}</td>
                  </tr>
                ))}
              </Table>
            ) : null}
          </Card>
          {c.status === "ACTIVE" && manage ? (
            <Card title="Süreyi uzat">
              <form action={extendRental} className="form-grid">
                <input type="hidden" name="id" value={c.id} />
                <label className="f">Kaç ay<input type="number" name="months" min="1" max="120" defaultValue={12} required /></label>
                <p className="small muted wide">Aynı aylık tutar ve ödeme günüyle yeni taksitler eklenir.</p>
                <div className="wide"><Submit>Uzat</Submit></div>
              </form>
            </Card>
          ) : null}
          {close ? (
            <Card title={c.status === "ACTIVE" ? "Sözleşmeyi kapat" : "Sözleşmeyi yeniden aç"}>
              {c.status === "ACTIVE" ? (
                <form action={closeRental} className="form-grid">
                  <input type="hidden" name="id" value={c.id} />
                  <label className="f wide"><span><input type="checkbox" name="dropFuture" defaultChecked /> Vadesi gelmemiş ve hiç ödenmemiş taksitleri sil</span></label>
                  <div className="wide actions">
                    <Submit name="to" value="ENDED" confirm="Sözleşme sona erdirilsin mi?">Sona erdir</Submit>
                    <Submit name="to" value="CANCELLED" className="danger" confirm="Sözleşme iptal edilsin mi?">İptal et</Submit>
                  </div>
                </form>
              ) : (
                <form action={closeRental}>
                  <input type="hidden" name="id" value={c.id} />
                  <p className="small muted">Kapatırken silinen gelecek taksitler sözleşme süresine göre yeniden yazılır.</p>
                  <Submit name="to" value="ACTIVE">Yeniden aktif yap</Submit>
                </form>
              )}
              {!activePays.length && !c.workOrders.length ? (
                <form action={deleteRental} style={{ marginTop: 10 }}>
                  <input type="hidden" name="id" value={c.id} />
                  <Submit className="danger" confirm="Sözleşme ve tüm taksitleri silinsin mi?">Sözleşmeyi sil</Submit>
                </form>
              ) : null}
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
