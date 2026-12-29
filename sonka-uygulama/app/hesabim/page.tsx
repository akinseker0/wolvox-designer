// Müşteri portalı (17-musteri-portali-kilavuz.md): mobil öncelikli, personel menüsü yok.
// Giriş kodu etkin SMS sağlayıcısıyla gider; deneme numaraları PORTAL_TEST_CODE ile girer. "Kartla öde" müşteriyi /odeme/<link> sayfasına götürür.
import { FEATURES } from "@/lib/features";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { getPortalPhone } from "@/lib/portal";
import { portalCallMe, portalLogout, portalPay, portalRequestCode, portalVerify } from "@/app/actions/portal";
import { companyInfo } from "@/lib/quoteData";
import { receivables } from "@/lib/ledger";
import { contractView, fmtDate, INST_STATUS, RENTAL_STATUS } from "@/lib/rental";
import { n, qty, showPhone, tl, money } from "@/lib/format";
import { totalsOf } from "@/lib/invoice";
import { KeepForm } from "@/components/keep-form";

export const metadata: Metadata = { title: "Müşteri hesabım" };
export const dynamic = "force-dynamic";

const WRAP: React.CSSProperties = { maxWidth: 560, margin: "0 auto", padding: "14px 12px 40px" };
const MUTED: React.CSSProperties = { color: "#6b7785", fontSize: 12.75 };
type SP = Promise<Record<string, string | undefined>>;

function Msg({ sp }: { sp: Record<string, string | undefined> }) {
  if (sp.hata) return <div className="warnbox" role="alert">{sp.hata}</div>;
  if (sp.ok) return <div className="warnbox" style={{ borderColor: "#9fd5b1", background: "#eefaf2" }}>{sp.ok}</div>;
  return null;
}

function Section({ title, children, empty }: { title: string; children?: React.ReactNode; empty?: boolean }) {
  return (
    <section className="card">
      <h3 style={{ margin: "0 0 8px", fontSize: 15 }}>{title}</h3>
      {empty ? <p style={MUTED}>Kayıt yok.</p> : children}
    </section>
  );
}

function Row({ left, right, sub }: { left: React.ReactNode; right?: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div style={{ padding: "7px 0", borderTop: "1px solid #eef0f3" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}><span>{left}</span>{right != null && <b style={{ whiteSpace: "nowrap" }}>{right}</b>}</div>
      {sub && <div style={MUTED}>{sub}</div>}
    </div>
  );
}

async function Header({ phone }: { phone?: string }) {
  const co = await companyInfo();
  const tel = co.phones[0]?.replace(/\s/g, "");
  return (
    <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 12 }}>
      <div>
        <div style={{ fontWeight: 700, fontSize: 17 }}>{co.name}</div>
        <div style={MUTED}>Müşteri hesabım</div>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {tel && <a className="btn sm" href={`tel:${tel}`} aria-label="Firmayı ara">📞 Ara</a>}
        {phone && <KeepForm action={portalLogout}><button className="sm">Çıkış</button></KeepForm>}
      </div>
    </header>
  );
}

function Login({ sp }: { sp: Record<string, string | undefined> }) {
  const no = sp.no;
  return (
    <section className="card">
      <h3 style={{ margin: "0 0 4px", fontSize: 15 }}>Müşteri girişi</h3>
      {!no ? (
        <KeepForm action={portalRequestCode} className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
          <label>Cep telefonunuz<input name="phone" inputMode="tel" autoComplete="tel" placeholder="05xx xxx xx xx" required /></label>
          <p style={MUTED}>Kayıtlı numaranıza SMS ile giriş kodu gönderilir. Şifre yok.</p>
          <button className="primary">Kod gönder</button>
        </KeepForm>
      ) : (
        <KeepForm action={portalVerify} className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
          <input type="hidden" name="phone" value={no} />
          <p style={MUTED}>{showPhone(no)} numarasına gelen kodu yazın.</p>
          <label>Giriş kodu<input name="code" inputMode="numeric" autoComplete="one-time-code" required /></label>
          <button className="primary">Giriş yap</button>
          <Link href="/hesabim" style={MUTED}>Numarayı değiştir</Link>
        </KeepForm>
      )}
      {no && (
        <KeepForm action={portalRequestCode} style={{ marginTop: 8 }}>
          <input type="hidden" name="phone" value={no} />
          <button className="sm">Kodu tekrar gönder</button>
        </KeepForm>
      )}
    </section>
  );
}

export default async function Portal({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const phone = await getPortalPhone();
  if (!phone) {
    return <main style={WRAP}><Header /><Msg sp={sp} /><Login sp={sp} /></main>;
  }

  const customers = await db.customer.findMany({ where: { deletedAt: null, OR: [{ phone }, { phone2: phone }] }, select: { id: true, name: true, partnerId: true }, orderBy: { createdAt: "asc" } });
  if (!customers.length) {
    return <main style={WRAP}><Header phone={phone} /><div className="warnbox">Bu numaraya kayıtlı müşteri kalmadı.</div></main>;
  }
  const c = customers.find((x) => x.id === sp.m) ?? customers[0];
  const today = new Date();

  const [reminders, rentals, planned, done, sales, invoices, devices, rec, payOn] = await Promise.all([
    db.maintenanceReminder.findMany({ where: { customerId: c.id, status: "OPEN" }, orderBy: { dueDate: "asc" }, select: { id: true, dueDate: true, note: true } }),
    db.rentalContract.findMany({ where: { customerId: c.id }, orderBy: { startDate: "desc" }, include: { installments: { orderBy: { dueDate: "asc" } }, workOrders: { select: { status: true } } } }),
    db.workOrder.findMany({ where: { customerId: c.id, status: { in: ["CENTER", "ASSIGNED", "POSTPONED"] }, scheduledAt: { not: null } }, orderBy: { scheduledAt: "asc" }, select: { id: true, orderNo: true, scheduledAt: true, service: { select: { name: true } } } }),
    db.workOrder.findMany({ where: { customerId: c.id, status: { in: ["DONE", "COMPLETED"] } }, orderBy: { doneAt: "desc" }, take: 20, select: { id: true, orderNo: true, doneAt: true, totalAmount: true, service: { select: { name: true } }, items: { where: { kind: "PRODUCT" }, select: { id: true, name: true, quantity: true } } } }),
    db.sale.findMany({ where: { customerId: c.id, cancelledAt: null }, orderBy: { createdAt: "desc" }, take: 20, select: { id: true, saleNo: true, createdAt: true, total: true, lines: { select: { id: true, name: true, quantity: true, product: { select: { name: true } } } } } }),
    db.invoice.findMany({ where: { customerId: c.id, direction: "GIDEN", status: "SENT" }, orderBy: { createdAt: "desc" }, take: 20, select: { id: true, invoiceNo: true, issuedAt: true, createdAt: true, totals: true, currency: true } }),
    db.customerDevice.findMany({ where: { customerId: c.id }, orderBy: { createdAt: "asc" }, select: { id: true, label: true, serialNo: true, createdAt: true } }),
    receivables({ customerId: c.id }),
    FEATURES.sanalPos ? db.integrationSetting.count({ where: { key: { in: ["ODEAL_PAY", "PAYTR", "IYZICO"] }, enabled: true } }) : 0,
  ]);
  const payable = Math.round((rec.woRows.filter((w) => !w.partnerId).reduce((a, w) => a + w.remaining, 0) + rec.saleRows.reduce((a, x) => a + x.remaining, 0)) * 100) / 100;
  const views = rentals.map((r) => ({ r, v: contractView(r) }));
  const rentalMaint = (FEATURES.kiralama ? views : []).filter((x) => x.v.maint).map((x) => ({ id: x.r.id, date: x.v.maint as Date, label: `Kiralık cihaz bakımı (sözleşme ${x.r.contractNo ?? "—"})` }));
  const nextMaint = [...reminders.map((m) => ({ id: m.id, date: m.dueDate, label: m.note || "Periyodik bakım" })), ...rentalMaint].sort((a, b) => +a.date - +b.date);

  return (
    <main style={WRAP}>
      <Header phone={phone} />
      <Msg sp={sp} />
      {customers.length > 1 && (
        <nav className="tabs" style={{ marginBottom: 10 }}>
          {customers.map((x) => <Link key={x.id} href={`/hesabim?m=${x.id}`} className={x.id === c.id ? "on" : ""}>{x.name}</Link>)}
        </nav>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, margin: "0 0 10px" }}>
        <p style={{ margin: 0 }}>Merhaba <b>{c.name}</b></p>
        {FEATURES.santral ? <KeepForm action={portalCallMe}><input type="hidden" name="customerId" value={c.id} /><button>Beni arayın</button></KeepForm> : null}
      </div>

      <Section title="Sıradaki bakım" empty={!nextMaint.length}>
        {nextMaint.map((m) => <Row key={m.id} left={m.label} right={fmtDate(m.date)} sub={m.date < today ? "Tarihi geçti" : undefined} />)}
      </Section>

      <Section title="Planlanan servis" empty={!planned.length}>
        {planned.map((w) => <Row key={w.id} left={w.service.name} right={fmtDate(w.scheduledAt)} sub={`Servis no ${w.orderNo}`} />)}
      </Section>

      <Section title="Açık bakiye">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
          <b style={{ fontSize: 20 }}>{tl(rec.total)}</b>
          {payable > 0.009 && payOn > 0 && !c.partnerId && <KeepForm action={portalPay}><input type="hidden" name="customerId" value={c.id} /><button className="primary">Kartla öde</button></KeepForm>}
        </div>
        {rec.total > 0.009 && (c.partnerId || payable < rec.total - 0.009) ? <p style={{ fontSize: 13, color: "#667" }}>{payable > 0.009 && !c.partnerId ? `Kartla ödenebilecek tutar ${tl(payable)}; kalanı servisi yapan firma tahsil eder.` : "Bu bakiyeyi servisi yapan firma tahsil eder."}</p> : null}
        {rec.woRows.map((w) => <Row key={w.id} left={`${w.service.name} (servis ${w.orderNo})`} right={tl(w.remaining)} />)}
        {rec.saleRows.map((s) => <Row key={s.id} left={`Mağaza satışı ${s.saleNo}`} right={tl(s.remaining)} />)}
      </Section>

      {FEATURES.kiralama && rentals.length > 0 && (
        <Section title="Kiralamalarım">
          {views.map(({ r, v }) => (
            <div key={r.id} style={{ borderTop: "1px solid #eef0f3", padding: "8px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><b>Sözleşme {r.contractNo ?? "—"}</b><span className="badge">{RENTAL_STATUS[r.status] ?? r.status}</span></div>
              <div style={MUTED}>{fmtDate(r.startDate)} – {fmtDate(v.end)} · Aylık {tl(r.monthlyAmount)} · Kalan {tl(v.rest)}</div>
              <details style={{ marginTop: 4 }}>
                <summary style={{ cursor: "pointer", fontSize: 13 }}>Taksitler ({v.inst.length})</summary>
                {v.inst.map((i) => <Row key={i.id} left={fmtDate(i.dueDate)} right={tl(i.amount)} sub={`${INST_STATUS[i.state] ?? i.state}${n(i.paid) > 0 && i.state !== "ODENDI" ? ` · ödenen ${tl(i.paid)}` : ""}`} />)}
              </details>
            </div>
          ))}
        </Section>
      )}

      <Section title="Yapılan servisler" empty={!done.length}>
        {done.map((w) => <Row key={w.id} left={w.service.name} right={tl(w.totalAmount)} sub={[`${fmtDate(w.doneAt)} · servis ${w.orderNo}`, w.items.length ? `Parçalar: ${w.items.map((i) => `${i.name} × ${qty(i.quantity)}`).join(", ")}` : ""].filter(Boolean).join(" — ")} />)}
      </Section>

      <Section title="Mağaza alışverişlerim" empty={!sales.length}>
        {sales.map((s) => <Row key={s.id} left={`Satış ${s.saleNo}`} right={tl(s.total)} sub={`${fmtDate(s.createdAt)} · ${s.lines.map((l) => `${l.name ?? l.product?.name ?? "Ürün"} × ${qty(l.quantity)}`).join(", ")}`} />)}
      </Section>

      <Section title="Faturalarım" empty={!invoices.length}>
        {invoices.map((f) => <Row key={f.id} left={<a href={`/hesabim/fatura/${f.id}`}>{f.invoiceNo ?? "Fatura"}</a>} right={money(totalsOf(f.totals).total, f.currency)} sub={`${fmtDate(f.issuedAt ?? f.createdAt)} · PDF indir`} />)}
      </Section>

      <Section title="Cihazlarım" empty={!devices.length}>
        {devices.map((x) => <Row key={x.id} left={x.label} sub={x.serialNo ? `Seri no ${x.serialNo}` : undefined} />)}
      </Section>
    </main>
  );
}
