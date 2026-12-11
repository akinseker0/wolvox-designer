import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, tl } from "@/lib/format";
import { allBalances, FIN_TABS, period, periodQs, rangeWhere } from "@/lib/finance";
import { receivables } from "@/lib/ledger";
import { PageHead, Card, SubTabs } from "@/components/ui";
import { Submit } from "@/components/client";
import { transferCash } from "@/app/actions/finance";
import { PeriodNav } from "../period-nav";

type SP = Record<string, string | undefined>;

export default async function Kasalar({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePerm("finance.allCash");
  const sp = await searchParams;
  const p = period(sp);
  const qs = periodQs(sp);
  const { boxes, banks, boxBal, bankBal } = await allBalances();
  const range = rangeWhere(p);
  const flows = await db.cashMovement.groupBy({ by: ["cashboxId", "bankAccountId"], _sum: { amount: true }, where: { createdAt: range }, having: {} });
  const inOut = await db.cashMovement.findMany({ where: { createdAt: range }, select: { cashboxId: true, bankAccountId: true, amount: true } });
  const io = (k: "cashboxId" | "bankAccountId", id: string) => {
    const rows = inOut.filter((m) => m[k] === id);
    return { in: rows.filter((m) => n(m.amount) > 0).reduce((s, m) => s + n(m.amount), 0), out: rows.filter((m) => n(m.amount) < 0).reduce((s, m) => s - n(m.amount), 0) };
  };
  void flows;
  const rec = await receivables();
  const partnerOpen = await db.workOrder.findMany({ where: { partnerId: { not: null }, status: { in: ["DONE", "COMPLETED"] } }, select: { partnerId: true, totalAmount: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } } });
  const openOf = (partnerId: string) => partnerOpen.filter((w) => w.partnerId === partnerId).reduce((s, w) => s + Math.max(0, n(w.totalAmount) - w.payments.reduce((a, x) => a + n(x.amount), 0)), 0);
  const centers = boxes.filter((b) => b.type === "CENTER");
  const bankTotal = banks.reduce((s, b) => s + bankBal(b.id), 0);
  const link = (href: string) => (qs ? `${href}?${qs}` : href);
  const Flow = ({ f }: { f: { in: number; out: number } }) => p.kind === "tumu" ? null : <div className="small muted">Dönemde giren {tl(f.in)} · çıkan {tl(f.out)}</div>;
  const all = [...boxes.map((b) => ({ id: `box:${b.id}`, name: b.name })), ...banks.map((b) => ({ id: `bank:${b.id}`, name: b.name }))];
  return (
    <>
      <PageHead title="Kasalar" sub="Nakit, kart ve havale ayrı durur. Dönem seçerek kasaları takip edin; kasa kapatma kasa detayındadır." />
      <SubTabs items={FIN_TABS} active="/finans/kasalar" />
      <PeriodNav path="/finans/kasalar" p={p} />
      {centers.map((c) => (
        <Card key={c.id} title={<Link href={link(`/finans/kasalar/${c.id}`)}>{c.name}</Link>} right={<Link className="small" href={link(`/finans/kasalar/${c.id}`)}>Merkez hareketleri</Link>}>
          <div className="grid g3">
            <div className="stat"><div className="v">{tl(boxBal(c.id, "CASH"))}</div><div className="l">Kasada duran nakit</div></div>
            <div className="stat"><div className="v">{tl(bankTotal)}</div><div className="l">Bankada (kart + havale)</div></div>
            <div className="stat"><div className="v">{tl(rec.woRows.filter((w) => !partnerOpen.length || true).reduce((s, w) => s + w.remaining, 0))}</div><div className="l">Açık hesap (alacak)</div></div>
          </div>
          <Flow f={io("cashboxId", c.id)} />
        </Card>
      ))}
      <Card title="Bankalar">
        <p className="small muted">Bakiye sistemden geçen hareketlerle izlenir, gerçek banka bakiyesi değildir.</p>
        {banks.length === 0 ? <div className="small">Banka hesabı yok. Ayarlar → Banka / POS bölümünden eklenir.</div> : (
          <div className="cards">
            {banks.map((b) => (
              <Link key={b.id} className="card" href={link(`/finans/kasalar/banka/${b.id}`)}>
                <b>{b.name}</b><div className="v">{tl(bankBal(b.id))}</div><Flow f={io("bankAccountId", b.id)} />
              </Link>
            ))}
          </div>
        )}
      </Card>
      <Card title="Partner kasaları">
        <p className="small muted">Partner işinde tüm ödeme türleri partnere yazılır.</p>
        {boxes.filter((b) => b.type === "PARTNER").length === 0 ? <div className="small">Partner kasası yok.</div> : (
          <div className="cards">
            {boxes.filter((b) => b.type === "PARTNER").map((b) => (
              <Link key={b.id} className="card" href={link(`/finans/kasalar/${b.id}`)}>
                <b>{b.partner?.name ?? b.name}</b><div className="v">{tl(boxBal(b.id))}</div>
                <div className="small">Nakit {tl(boxBal(b.id, "CASH"))} · Kredi kartı {tl(boxBal(b.id, "CARD"))} · Havale {tl(boxBal(b.id, "TRANSFER"))} · Açık hesap {tl(b.partnerId ? openOf(b.partnerId) : 0)}</div>
                <Flow f={io("cashboxId", b.id)} />
              </Link>
            ))}
          </div>
        )}
      </Card>
      <Card title="Teknisyen kasaları">
        <p className="small muted">Yalnızca müşteriden alınan nakit.</p>
        <div className="cards">
          {boxes.filter((b) => b.type === "TECHNICIAN").map((b) => (
            <Link key={b.id} className="card" href={link(`/finans/kasalar/${b.id}`)}>
              <b>{b.technician?.name ?? b.name}</b><div className="v">{tl(boxBal(b.id))}</div><Flow f={io("cashboxId", b.id)} />
            </Link>
          ))}
        </div>
      </Card>
      <Card title="Kurallar">
        <ul className="small">
          <li>İş yerinde alınan nakit teknisyenin (partner işinde partnerin) nakit kasasına düşer.</li>
          <li>Kart ve havale firma işinde seçilen banka hesabına, partner işinde partner kasasına yazılır.</li>
          <li>Açık hesap para değil alacaktır; kasa bakiyesine katılmaz.</li>
        </ul>
      </Card>
      <details className="card">
        <summary><b>Kasa transferi</b></summary>
        <form action={transferCash} className="form-grid" style={{ marginTop: 10 }}>
          <label className="f">Kaynak kasa<select name="from" required defaultValue="">{[<option key="" value="" disabled>Seçin</option>, ...all.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)]}</select></label>
          <label className="f">Hedef kasa<select name="to" required defaultValue="">{[<option key="" value="" disabled>Seçin</option>, ...all.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)]}</select></label>
          <label className="f">Tutar<input name="amount" type="number" step="0.01" min="0.01" required /></label>
          <label className="f">Açıklama<input name="note" placeholder="Örn. bankaya yatırıldı" /></label>
          <div className="wide"><Submit className="primary">Aktar</Submit></div>
        </form>
      </details>
    </>
  );
}
