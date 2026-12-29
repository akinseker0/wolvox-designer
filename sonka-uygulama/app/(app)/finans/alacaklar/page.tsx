import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { can, requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, tl } from "@/lib/format";
import { addDays, dayStart, finTabs } from "@/lib/finance";
import { customerDebts, receivables } from "@/lib/ledger";
import { cariText } from "@/lib/cari-core";
import { FEATURES } from "@/lib/features";
import { getSetting } from "@/lib/settings";
import { companyInfo } from "@/lib/quoteData";
import { defaultTlIban, fillDropEmpty, payBanks } from "@/lib/bank";
import { D_WA_REMINDER } from "@/lib/pbx";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { collectReceivable, setPaymentPromise } from "@/app/actions/workorders";
import { technicians } from "@/lib/wo";
import { cancelPaymentLink, createPaymentLink } from "@/app/actions/pay";
import { BankPick } from "@/components/bank-pick";
import { enabledProviders, PAY_STATUS, PROVIDER_LABEL } from "@/lib/pay/core";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type Cust = { id: string; name: string; phone: string | null; isCompany: boolean; partner: { name: string } | null } | null;
const group = (c: Cust) => (!c ? "Müşteri seçilmedi" : FEATURES.partner && c.partner ? `Partner · ${c.partner.name}` : "Müşteri");
const waPhone = (p: string | null) => { const x = (p ?? "").replace(/\D/g, ""); return x.length === 10 ? `90${x}` : x.startsWith("0") ? `9${x}` : x; };

export default async function Alacaklar({ searchParams }: { searchParams: Promise<{ tahsil?: string }> }) {
  const u = await requirePerm("finance.receivables");
  const sp = await searchParams;
  const [rec, debts, banks, company, payProviders, openLinks, techs] = await Promise.all([
    receivables(),
    customerDebts(),
    payBanks(),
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
  // [2026-12-29 prova] Müşteriler tablosu carinin bakiyesini gösterir (Borç (B) / Alacak (A)); toplam ana sayfadaki "Toplam borç (B)"
  // ile aynı kaynaktan. Servis / satış kalanları aşağıda yalnız tahsil etmek için ayrı satır satır durur.
  const byCust = new Map<string, { c: Cust; jobs: number; balance: number; promise: Date | null; nos: string[] }>();
  const entry = (c: NonNullable<Cust>) => byCust.get(c.id) ?? { c, jobs: 0, balance: debts.balances.get(c.id)?.balance ?? 0, promise: null, nos: [] };
  for (const w of rec.woRows) {
    const e = entry(w.customer);
    e.jobs++; e.nos.push(String(w.orderNo));
    if (w.paymentPromiseDate && (!e.promise || w.paymentPromiseDate < e.promise)) e.promise = w.paymentPromiseDate;
    byCust.set(w.customer.id, e);
  }
  for (const s of rec.saleRows) {
    if (!s.customer) continue;
    const e = entry(s.customer);
    e.nos.push(String(s.saleNo));
    byCust.set(s.customer.id, e);
  }
  // servis / satış kalanı olmayan ama cari bakiyesi borç olan müşteriler (fatura, dekont, açılış bakiyesi)
  const debtIds = [...debts.balances].filter(([id, v]) => v.balance > 0.004 && !byCust.has(id)).map(([id]) => id);
  if (debtIds.length) {
    const more = await db.customer.findMany({ where: { id: { in: debtIds } }, select: { id: true, name: true, phone: true, isCompany: true, partner: { select: { name: true } } } });
    for (const c of more) byCust.set(c.id, entry(c));
  }
  const custs = [...byCust.values()].sort((a, b) => b.balance - a.balance);
  const canCollect = can(u, "workorders.collect", "finance.receivables");
  const techName = new Map(techs.map((t) => [t.id, t.name]));
  // Santral → SMS → Otomatik SMS'teki alacak hatırlatma şablonu; IBAN yoksa {iban} geçen satır çıkar (15 satır 69, 131)
  const msg = (name: string, amt: number, nos: string[]) => encodeURIComponent(fillDropEmpty(waTpl, { musteri: name, tutar: tl(amt), isno: nos.join(", "), iban: iban ?? "", firma: co.name || company, firmatel: co.phones[0] ?? "" }));
  return (
    <>
      <PageHead title="Müşteri borçları" sub="Müşterinin cari bakiyesi: Borç (B) müşterinin bize borcu, Alacak (A) müşterinin bizden alacağı. Tahsil edilecek servis ve satış kalanları aşağıda." />
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/alacaklar" />
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="red" label="Toplam borç (B)" value={tl(debts.total)} />
        <Stat color="orange" label={`Ödeme sözü geçmiş · ${late.length} servis`} value={tl(sum(late))} />
        <Stat color="green" label={`7 gün içinde ödeyecek · ${soon.length} servis`} value={tl(sum(soon))} />
      </div>

      <p className="small muted" style={{ marginBottom: 10 }}>Parayı kim alacağını seçmek ve faturası kesilmeyen servisler için <Link href="/finans/bekleyenler">Bekleyenler</Link> sayfasına bakın.</p>
      <Card title="Müşteriler">
        {custs.length === 0 ? <Empty>Açık borç yok.</Empty> : (
          <Table head={["Müşteri", "Telefon", ...(FEATURES.partner ? ["Müşteri grubu"] : []), <span key="i" className="r">Servis</span>, <span key="k" className="r">Bakiye</span>, "Ödeme sözü", ""]}>
            {custs.map((x) => (
              <tr key={x.c!.id}>
                <td><Link href={`/musteriler/${x.c!.id}`}>{x.c!.name}</Link></td>
                <td>{x.c!.phone ?? "—"}</td>
                {FEATURES.partner ? <td>{group(x.c)}</td> : null}
                <td className="r">{x.jobs}</td>
                <td className={`r ${x.balance < -0.004 ? "pos" : ""}`}><b>{cariText(x.balance)}</b></td>
                <td className={x.promise && x.promise < today ? "neg" : ""}>{x.promise ? d(x.promise) : "—"}</td>
                <td><div className="actions">
                  {x.c!.phone && x.balance > 0.004 ? <a className="btn sm" target="_blank" rel="noreferrer" href={`https://wa.me/${waPhone(x.c!.phone)}?text=${msg(x.c!.name, x.balance, x.nos)}`}>WhatsApp</a> : null}
                  {canLink && !(FEATURES.partner && x.c!.partner) ? <KeepForm action={createPaymentLink} className="inline"><input type="hidden" name="customerId" value={x.c!.id} />{provSel}<Submit className="sm">Ödeme linki</Submit></KeepForm> : null}
                </div></td>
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
                <td><div className="actions"><Link className="btn sm" href={`/finans/odeme-linki/${l.id}`}>Aç</Link>{l.status === "PENDING" && can(u, "finance.payLink") ? <KeepForm action={cancelPaymentLink}><input type="hidden" name="id" value={l.id} /><Submit className="sm danger" confirm="Ödeme linki iptal edilsin mi? Müşteri bu linkle ödeme yapamaz.">İptal</Submit></KeepForm> : null}</div></td>
              </tr>
            ))}
          </Table>
        </Card>
      ) : null}
      <Card title="Servisler">
        {rec.woRows.length === 0 ? <Empty>Kalanı olan servis yok.</Empty> : (
          <Table head={["No", "Tarih", "Müşteri", "Telefon", ...(FEATURES.partner ? ["Müşteri grubu"] : []), <span key="t" className="r">İşlem tutarı</span>, <span key="a" className="r">Alınan</span>, <span key="k" className="r">Kalan</span>, "Ödeme sözü", "İşlem"]}>
            {rec.woRows.map((w) => (
              <tr key={w.id}>
                <td><Link href={`/is-emirleri/${w.id}`}>{w.orderNo}</Link>{w.collectorId ? <div className="small muted">Tahsilatta: {techName.get(w.collectorId) ?? "personel"}</div> : null}{w.invoiceStatus === "PENDING" ? <div className="small muted">Faturası kesilmedi</div> : null}</td>
                <td>{d(w.doneAt)}</td>
                <td><Link href={`/musteriler/${w.customer.id}`}>{w.customer.name}</Link>{w.service ? <div className="small muted">{w.service.name}</div> : null}</td>
                <td>{w.customer.phone ?? "—"}</td>
                {FEATURES.partner ? <td>{group(w.customer)}</td> : null}
                <td className="r">{tl(w.totalAmount)}</td>
                <td className="r">{tl(w.paid)}</td>
                <td className="r"><b>{tl(w.remaining)}</b></td>
                <td>
                  {canCollect ? (
                    <KeepForm action={setPaymentPromise} className="inline"><input type="hidden" name="id" value={w.id} /><input type="date" name="date" defaultValue={isoDate(w.paymentPromiseDate)} style={{ width: 140 }} /><Submit className="sm">Kaydet</Submit></KeepForm>
                  ) : w.paymentPromiseDate ? d(w.paymentPromiseDate) : "—"}
                </td>
                <td><div className="actions">{canCollect ? <Link className="btn sm" href={`/finans/alacaklar?tahsil=${w.id}#tahsil`}>Tahsil et</Link> : null}{canLink && !(FEATURES.partner && w.customer.partner) ? <KeepForm action={createPaymentLink} className="inline"><input type="hidden" name="workOrderId" value={w.id} />{provSel}<Submit className="sm">Link</Submit></KeepForm> : null}</div></td>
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
            <KeepForm action={collectReceivable} className="form-grid">
              <input type="hidden" name="id" value={w.id} />
              <label className="f">Alınan tutar (kalan {tl(w.remaining)})<NumInput kind="money" name="amount" min="0.01" max={w.remaining} defaultValue={w.remaining} required /></label>
              <label className="f">Ödeme<select name="paymentMethod" defaultValue="CASH"><option value="CASH">Nakit</option><option value="CARD">Kredi kartı</option><option value="TRANSFER">Havale / EFT</option><option value="OTHER">Diğer (açıklamaya yazın)</option></select></label>
              <BankPick banks={banks} canAdd={can(u, "settings.bankPos")} />
              <label className="f wide">Açıklama<input name="note" /></label>
              <div className="wide inline"><Submit className="primary">Tahsilatı kaydet</Submit><Link className="btn" href="/finans/alacaklar">Vazgeç</Link></div>
            </KeepForm>
          </Card>
        );
      })() : null}

      <Card title="Mağaza satışlarından kalan">
        {rec.saleRows.length === 0 ? <Empty>Ödemesi tamamlanmamış satış yok.</Empty> : (
          <Table head={["Satış", "Tarih", "Müşteri", <span key="t" className="r">Tutar</span>, <span key="a" className="r">Alınan</span>, <span key="k" className="r">Kalan</span>, ""]}>
            {rec.saleRows.map((s) => (
              <tr key={s.id}>
                <td><Link href={`/satis/${s.id}`}>Satış #{s.saleNo}</Link></td><td>{d(s.createdAt)}</td><td>{s.customer ? <Link href={`/musteriler/${s.customer.id}`}>{s.customer.name}</Link> : "Müşteri seçilmedi"}</td>
                <td className="r">{tl(s.total)}</td><td className="r">{tl(s.paid)}</td><td className="r"><b>{tl(s.remaining)}</b></td>
                <td>{canSale ? <Link className="btn sm" href={`/satis/${s.id}#tahsil`}>Tahsil et</Link> : null}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

    </>
  );
}
