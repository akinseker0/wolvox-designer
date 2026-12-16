import Link from "next/link";
import { InstallmentSelect } from "@/components/installments";
import { can, requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, tl } from "@/lib/format";
import { addDays, dayStart, finTabs } from "@/lib/finance";
import { receivables } from "@/lib/ledger";
import { FEATURES } from "@/lib/features";
import { getSetting } from "@/lib/settings";
import { companyInfo } from "@/lib/quoteData";
import { defaultTlIban, fillDropEmpty } from "@/lib/bank";
import { D_WA_REMINDER } from "@/lib/pbx";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { assignCollector, bulkInvoicePending, collectReceivable, setPaymentPromise } from "@/app/actions/workorders";
import { technicians } from "@/lib/wo";
import { cancelPaymentLink, createPaymentLink } from "@/app/actions/pay";
import { enabledProviders, PAY_STATUS, PROVIDER_LABEL } from "@/lib/pay/core";

type Cust = { id: string; name: string; phone: string | null; isCompany: boolean; partner: { name: string } | null } | null;
const group = (c: Cust) => (!c ? "Perakende" : FEATURES.partner && c.partner ? `Partner · ${c.partner.name}` : c.isCompany ? "Kurumsal" : "Bireysel");
const waPhone = (p: string | null) => { const x = (p ?? "").replace(/\D/g, ""); return x.length === 10 ? `90${x}` : x.startsWith("0") ? `9${x}` : x; };

export default async function Alacaklar({ searchParams }: { searchParams: Promise<{ tahsil?: string }> }) {
  const u = await requirePerm("finance.receivables");
  const sp = await searchParams;
  const [rec, posDevices, banks, company, payProviders, openLinks, techs] = await Promise.all([
    receivables(),
    db.posDevice.findMany({ orderBy: { name: "asc" } }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" } }, orderBy: { name: "asc" } }),
    getSetting<string>("companyName", "Firma"),
    enabledProviders(),
    db.paymentLink.findMany({ where: { status: { in: ["PENDING", "PAID"] }, OR: [{ status: "PENDING" }, { paidAt: { gte: new Date(Date.now() - 7 * 86400_000) } }] }, orderBy: { createdAt: "desc" }, take: 30, include: { customer: { select: { id: true, name: true } } } }),
    technicians(),
  ]);
  const [waTpl, co, iban] = await Promise.all([getSetting<string>("whatsappReminderTemplate", D_WA_REMINDER), companyInfo(), defaultTlIban()]);
  const canLink = can(u, "finance.payLink") && payProviders.length > 0;
  const canSale = can(u, "sales.pos");
  const defProvider = (payProviders.find((p) => p.isDefault) ?? payProviders[0])?.provider;
  const provSel = payProviders.length > 1 ? <select name="provider" defaultValue={defProvider} aria-label="Ödeme nereden alınsın?" title="Ödeme nereden alınsın?" style={{ width: "auto" }}>{payProviders.map((p) => <option key={p.provider} value={p.provider}>{p.label}</option>)}</select> : null;
  const today = dayStart(new Date()), week = addDays(today, 8);
  const late = rec.woRows.filter((w) => w.paymentPromiseDate && w.paymentPromiseDate < today);
  const soon = rec.woRows.filter((w) => w.paymentPromiseDate && w.paymentPromiseDate >= today && w.paymentPromiseDate < week);
  const sum = (a: { remaining: number }[]) => a.reduce((s, x) => s + x.remaining, 0);
  const byCust = new Map<string, { c: Cust; jobs: number; total: number; promise: Date | null; woIds: string[]; nos: string[] }>();
  for (const w of rec.woRows) {
    const k = w.customer.id;
    const e = byCust.get(k) ?? { c: w.customer, jobs: 0, total: 0, promise: null, woIds: [], nos: [] };
    e.jobs++; e.total += w.remaining; e.woIds.push(w.id); e.nos.push(String(w.orderNo));
    if (w.paymentPromiseDate && (!e.promise || w.paymentPromiseDate < e.promise)) e.promise = w.paymentPromiseDate;
    byCust.set(k, e);
  }
  for (const s of rec.saleRows) {
    if (!s.customer) continue;
    const e = byCust.get(s.customer.id) ?? { c: s.customer, jobs: 0, total: 0, promise: null, woIds: [], nos: [] };
    e.total += s.remaining; e.nos.push(String(s.saleNo));
    byCust.set(s.customer.id, e);
  }
  const custs = [...byCust.values()].sort((a, b) => b.total - a.total);
  const canCollect = can(u, "workorders.collect", "finance.receivables");
  const canMark = can(u, "invoice.mark", "invoice.manual", "invoice.issue");
  const techName = new Map(techs.map((t) => [t.id, t.name]));
  const sel = (ids: string[]) => (ids.length ? <input type="checkbox" name="ids" value={ids.join(",")} form="alacak-toplu" aria-label="Seç" /> : null);
  // Santral → SMS → Otomatik SMS'teki alacak hatırlatma şablonu; IBAN yoksa {iban} geçen satır çıkar (15 satır 69, 131)
  const msg = (name: string, amt: number, nos: string[]) => encodeURIComponent(fillDropEmpty(waTpl, { musteri: name, tutar: tl(amt), isno: nos.join(", "), iban: iban ?? "", firma: co.name || company, firmatel: co.phones[0] ?? "" }));
  return (
    <>
      <PageHead title="Müşteri alacakları" sub="Teknisyen işi kapatırken kalem toplamından az aldıysa kalan tutar burada durur." />
      <SubTabs items={finTabs(u)} active="/finans/alacaklar" />
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="red" label="Toplam müşteri alacağı" value={tl(rec.total)} />
        <Stat color="orange" label={`Ödeme sözü geçmiş · ${late.length} iş`} value={tl(sum(late))} />
        <Stat color="green" label={`7 gün içinde ödeyecek · ${soon.length} iş`} value={tl(sum(soon))} />
      </div>

      {canCollect || canMark ? (
        <Card title="Seçilenler" right={<span className="small muted">Müşteri satırı seçilirse o müşterinin kalanı olan tüm işleri seçilmiş olur</span>}>
          <form id="alacak-toplu" action={assignCollector} className="inline">
            {canCollect ? <>
              <label className="f">Tahsilata gidecek teknisyen<select name="collectorId" defaultValue=""><option value="">— (atamayı kaldır)</option>{techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
              <Submit className="primary">Tahsilata gönder</Submit>
            </> : null}
            {canMark ? <button type="submit" formAction={bulkInvoicePending}>Fatura kesilecek işaretle</button> : null}
          </form>
          <p className="small muted">Tahsilata gönderilen iş teknisyenin Saha ekranında &quot;Tahsilat bekleyenler&quot;de görünür; kalan alınınca atama kendiliğinden kalkar.{FEATURES.partner ? " Partner işlerinde kalanı partner tahsil eder." : ""}</p>
        </Card>
      ) : null}
      <Card title="Müşteriler">
        {custs.length === 0 ? <Empty>Açık alacak yok.</Empty> : (
          <Table head={["Seç", "Müşteri", "Telefon", "Müşteri grubu", <span key="i" className="r">İş emri</span>, <span key="k" className="r">Kalan alacak</span>, "Ödeme sözü", ""]}>
            {custs.map((x) => (
              <tr key={x.c!.id}>
                <td>{sel(x.woIds)}</td>
                <td><Link href={`/musteriler/${x.c!.id}`}>{x.c!.name}</Link></td>
                <td>{x.c!.phone ?? "—"}</td>
                <td>{group(x.c)}</td>
                <td className="r">{x.jobs}</td>
                <td className="r"><b>{tl(x.total)}</b></td>
                <td className={x.promise && x.promise < today ? "neg" : ""}>{x.promise ? d(x.promise) : "—"}</td>
                <td className="inline">
                  {x.c!.phone ? <a className="btn sm" target="_blank" rel="noreferrer" href={`https://wa.me/${waPhone(x.c!.phone)}?text=${msg(x.c!.name, x.total, x.nos)}`}>WhatsApp</a> : null}
                  {canLink && !(FEATURES.partner && x.c!.partner) ? <form action={createPaymentLink} className="inline"><input type="hidden" name="customerId" value={x.c!.id} />{provSel}<Submit className="sm">Ödeme linki</Submit></form> : null}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {openLinks.length ? (
        <Card title="Açık ödeme linkleri" right={<span className="small muted">bekleyenler ve son 7 günde ödenenler</span>}>
          <Table head={["Oluşturma", "Müşteri", "Sağlayıcı", <span key="t" className="r">Tutar</span>, "Durum", "Son gün", ""]}>
            {openLinks.map((l) => (
              <tr key={l.id}>
                <td>{d(l.createdAt)}</td>
                <td><Link href={`/musteriler/${l.customer.id}`}>{l.customer.name}</Link></td>
                <td>{PROVIDER_LABEL[l.provider]}</td>
                <td className="r">{tl(l.paidAmount ?? l.amount)}</td>
                <td>{PAY_STATUS[l.status]}</td>
                <td>{l.status === "PENDING" ? d(l.expiresAt) : "—"}</td>
                <td className="inline"><Link className="btn sm" href={`/finans/odeme-linki/${l.id}`}>Aç</Link>{l.status === "PENDING" && can(u, "finance.payLink") ? <form action={cancelPaymentLink}><input type="hidden" name="id" value={l.id} /><Submit className="sm danger" confirm="Ödeme linki iptal edilsin mi? Müşteri bu linkle ödeme yapamaz.">İptal</Submit></form> : null}</td>
              </tr>
            ))}
          </Table>
        </Card>
      ) : null}
      <Card title="İş emirleri">
        {rec.woRows.length === 0 ? <Empty>Kalanı olan iş yok.</Empty> : (
          <Table head={["Seç", "No", "Tarih", "Müşteri", "Telefon", "Müşteri grubu", <span key="t" className="r">İşlem tutarı</span>, <span key="a" className="r">Alınan</span>, <span key="k" className="r">Kalan</span>, "Ödeme sözü", "İşlem"]}>
            {rec.woRows.map((w) => (
              <tr key={w.id}>
                <td>{sel([w.id])}</td>
                <td><Link href={`/is-emirleri/${w.id}`}>{w.orderNo}</Link>{w.collectorId ? <div className="small muted">Tahsilatta: {techName.get(w.collectorId) ?? "teknisyen"}</div> : null}{w.invoiceStatus === "PENDING" ? <div className="small muted">Faturalanacak</div> : null}</td>
                <td>{d(w.doneAt)}</td>
                <td><Link href={`/musteriler/${w.customer.id}`}>{w.customer.name}</Link>{w.service ? <div className="small muted">{w.service.name}</div> : null}</td>
                <td>{w.customer.phone ?? "—"}</td>
                <td>{group(w.customer)}</td>
                <td className="r">{tl(w.totalAmount)}</td>
                <td className="r">{tl(w.paid)}</td>
                <td className="r"><b>{tl(w.remaining)}</b></td>
                <td>
                  {canCollect ? (
                    <form action={setPaymentPromise} className="inline"><input type="hidden" name="id" value={w.id} /><input type="date" name="date" defaultValue={isoDate(w.paymentPromiseDate)} style={{ width: 140 }} /><Submit className="sm">Kaydet</Submit></form>
                  ) : w.paymentPromiseDate ? d(w.paymentPromiseDate) : "—"}
                </td>
                <td className="inline">{canCollect ? <Link className="btn sm primary" href={`/finans/alacaklar?tahsil=${w.id}#tahsil`}>Tahsil et</Link> : null}{canLink && !(FEATURES.partner && w.customer.partner) ? <form action={createPaymentLink} className="inline"><input type="hidden" name="workOrderId" value={w.id} />{provSel}<Submit className="sm">Link</Submit></form> : null}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      {sp.tahsil && canCollect ? (() => {
        const w = rec.woRows.find((x) => x.id === sp.tahsil);
        if (!w) return null;
        return (
          <Card id="tahsil" title={`Tahsil et · ${w.orderNo} · ${w.customer.name}`}>
            <form action={collectReceivable} className="form-grid">
              <input type="hidden" name="id" value={w.id} />
              <label className="f">Alınan tutar (kalan {tl(w.remaining)})<input name="amount" type="number" step="0.01" min="0.01" max={w.remaining} defaultValue={w.remaining} required /></label>
              <label className="f">Ödeme<select name="paymentMethod" defaultValue="CASH"><option value="CASH">Nakit</option><option value="CARD">Kredi kartı</option><option value="TRANSFER">Havale / EFT</option><option value="OTHER">Diğer (açıklamaya yazın)</option></select></label>
              <label className="f">POS cihazı (kartta)<select name="posDeviceId" defaultValue=""><option value="">—</option>{posDevices.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><InstallmentSelect />
              <label className="f">Havale yapılan banka<select name="bankId" defaultValue=""><option value="">—</option>{banks.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
              <label className="f wide">Açıklama<input name="note" /></label>
              <div className="wide inline"><Submit className="primary">Tahsilatı kaydet</Submit><Link className="btn" href="/finans/alacaklar">Vazgeç</Link></div>
            </form>
          </Card>
        );
      })() : null}

      <Card title="Mağaza satışlarından kalan">
        {rec.saleRows.length === 0 ? <Empty>Ödemesi tamamlanmamış satış yok.</Empty> : (
          <Table head={["Satış", "Tarih", "Müşteri", <span key="t" className="r">Tutar</span>, <span key="a" className="r">Alınan</span>, <span key="k" className="r">Kalan</span>, ""]}>
            {rec.saleRows.map((s) => (
              <tr key={s.id}>
                <td><Link href={`/satis/${s.id}`}>Satış #{s.saleNo}</Link></td><td>{d(s.createdAt)}</td><td>{s.customer ? <Link href={`/musteriler/${s.customer.id}`}>{s.customer.name}</Link> : "Perakende"}</td>
                <td className="r">{tl(s.total)}</td><td className="r">{tl(s.paid)}</td><td className="r"><b>{tl(s.remaining)}</b></td>
                <td>{canSale ? <Link className="btn sm primary" href={`/satis/${s.id}#tahsil`}>Tahsil et</Link> : null}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

    </>
  );
}
