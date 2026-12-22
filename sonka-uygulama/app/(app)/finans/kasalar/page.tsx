import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { isoDate, money, n, tl } from "@/lib/format";
import { allRates } from "@/lib/fx";
import { BANK_KIND } from "@/lib/bank-labels";
import { allBalances, finTabs, period, periodQs, rangeWhere } from "@/lib/finance";
import { receivables } from "@/lib/ledger";
import { FEATURES } from "@/lib/features";
import { PageHead, Card, SubTabs } from "@/components/ui";
import { Submit } from "@/components/client";
import { transferMoney } from "@/app/actions/bank";
import { F } from "@/components/ui";
import { PeriodNav } from "../period-nav";

type SP = Record<string, string | undefined>;

export default async function Kasalar({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("finance.allCash");
  const sp = await searchParams;
  const p = period(sp);
  const qs = periodQs(sp);
  const { boxes, banks, boxBal, bankBal } = await allBalances();
  const range = rangeWhere(p);
  const inOut = await db.cashMovement.findMany({ where: { createdAt: range }, select: { cashboxId: true, bankAccountId: true, amount: true } });
  const io = (k: "cashboxId" | "bankAccountId", id: string) => {
    const rows = inOut.filter((m) => m[k] === id);
    return { in: rows.filter((m) => n(m.amount) > 0).reduce((s, m) => s + n(m.amount), 0), out: rows.filter((m) => n(m.amount) < 0).reduce((s, m) => s - n(m.amount), 0) };
  };
  const rec = await receivables();
  const partnerOpen = !FEATURES.partner ? [] : await db.workOrder.findMany({ where: { partnerId: { not: null }, status: { in: ["DONE", "COMPLETED"] } }, select: { partnerId: true, totalAmount: true, payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } } } });
  const openOf = (partnerId: string) => partnerOpen.filter((w) => w.partnerId === partnerId).reduce((s, w) => s + Math.max(0, n(w.totalAmount) - w.payments.reduce((a, x) => a + n(x.amount), 0)), 0);
  const resmi = sp.resmi === "1" ? true : sp.resmi === "0" ? false : null;
  const centers = boxes.filter((b) => b.type === "CENTER" && (b.active || boxBal(b.id) !== 0) && (resmi == null || b.isOfficial === resmi));
  const rates = await allRates();
  const openBanks = banks.filter((b) => !b.closedAt || bankBal(b.id) !== 0);
  // para birimi bazında banka toplamı ve TL karşılığı
  const byCur = new Map<string, number>();
  for (const b of openBanks) byCur.set(b.currency, (byCur.get(b.currency) ?? 0) + bankBal(b.id));
  const missingRate = [...byCur.keys()].filter((c) => c !== "TRY" && !rates[c]);
  const bankTotal = [...byCur.entries()].reduce((s, [c, v]) => s + v * (c === "TRY" ? 1 : rates[c] ?? 0), 0);
  const link = (href: string) => (qs ? `${href}?${qs}` : href);
  const Flow = ({ f, c }: { f: { in: number; out: number }; c?: string }) => p.kind === "tumu" ? null : <div className="small muted">Dönemde giren {money(f.in, c)} · çıkan {money(f.out, c)}</div>;
  const all = [...boxes.filter((b) => (b.type !== "CENTER" || b.active) && (FEATURES.partner || b.type !== "PARTNER")).map((b) => ({ id: `box:${b.id}`, name: `${b.name} (TL)` })), ...banks.filter((b) => !b.closedAt).map((b) => ({ id: `bank:${b.id}`, name: `${b.name} (${b.currency})` }))];
  const resmiLink = (v: string | null) => { const o = new URLSearchParams(qs); if (v) o.set("resmi", v); else o.delete("resmi"); const t = o.toString(); return t ? `/finans/kasalar?${t}` : "/finans/kasalar"; };
  return (
    <>
      <PageHead title="Kasalar" sub="Nakit, kart ve havale ayrı durur. Dönem seçerek kasaları takip edin; kasa kapatma kasa detayındadır." />
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/kasalar" />
      <PeriodNav path="/finans/kasalar" p={p} />
      <div className="pills" style={{ marginBottom: 10 }}>
        <Link className={resmi == null ? "on" : ""} href={resmiLink(null)}>Tüm kasalar</Link>
        <Link className={resmi === true ? "on" : ""} href={resmiLink("1")}>Resmi</Link>
        <Link className={resmi === false ? "on" : ""} href={resmiLink("0")}>Gayri resmi</Link>
      </div>
      {centers.map((c) => (
        <Card key={c.id} title={<><Link href={link(`/finans/kasalar/${c.id}`)}>{c.name}</Link>{c.isOfficial ? "" : <span className="small muted"> · gayri resmi</span>}{c.active ? "" : <span className="small muted"> · pasif</span>}</>} right={<Link className="small" href={link(`/finans/kasalar/${c.id}`)}>Merkez hareketleri</Link>}>
          <div className="grid g3">
            <div className="stat"><div className="v">{tl(boxBal(c.id, "CASH"))}</div><div className="l">Kasada duran nakit</div></div>
            <div className="stat"><div className="v">{tl(bankTotal)}</div><div className="l">Bankada, TL karşılığı{missingRate.length ? ` (${missingRate.join(", ")} kuru yok)` : ""}</div></div>
            <div className="stat"><div className="v">{tl(rec.woRows.filter((w) => !partnerOpen.length || true).reduce((s, w) => s + w.remaining, 0))}</div><div className="l">Açık hesap (alacak)</div></div>
          </div>
          <Flow f={io("cashboxId", c.id)} />
        </Card>
      ))}
      <Card title="Bankalar">
        <p className="small muted">Bakiye sistemden geçen hareketlerle izlenir, gerçek banka bakiyesi değildir.</p>
        {byCur.size ? (
          <div className="grid g4" style={{ marginBottom: 10 }}>
            {[...byCur.entries()].map(([c, v]) => <div key={c} className="stat"><div className="v">{money(v, c)}</div><div className="l">{c}{c !== "TRY" ? (rates[c] ? ` · ${tl(v * rates[c])}` : " · kur yok") : ""}</div></div>)}
            <div className="stat"><div className="v">{tl(bankTotal)}</div><div className="l">Toplam banka varlığı (TL)</div></div>
          </div>
        ) : null}
        {openBanks.length === 0 ? <div className="small">Banka hesabı yok. Ayarlar → Banka / POS bölümünden eklenir.</div> : (
          <div className="cards">
            {openBanks.map((b) => (
              <Link key={b.id} className="card" href={link(`/finans/kasalar/banka/${b.id}`)}>
                <b>{b.parentId ? "↳ " : ""}{b.name}</b> <span className="small muted">{BANK_KIND[b.kind] ?? b.kind}{b.closedAt ? " · kapalı" : ""}</span><div className="v">{money(bankBal(b.id), b.currency)}</div><Flow f={io("bankAccountId", b.id)} c={b.currency} />
              </Link>
            ))}
          </div>
        )}
      </Card>
      {FEATURES.partner ? <Card title="Partner kasaları">
        <p className="small muted">Partner servisinde tüm ödeme türleri partnere yazılır.</p>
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
      </Card> : null}
      <Card title="Personel kasaları">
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
          <li>İş yerinde alınan nakit personelin{FEATURES.partner ? " (partner servisinde partnerin)" : ""} nakit kasasına düşer.</li>
          <li>Kart ve havale {FEATURES.partner ? "firma servisinde seçilen banka hesabına, partner servisinde partner kasasına yazılır." : "seçilen banka hesabına yazılır."}</li>
          <li>Açık hesap para değil alacaktır; kasa bakiyesine katılmaz.</li>
        </ul>
      </Card>
      <details className="card">
        <summary><b>Kasa transferi / döviz alış-satış</b></summary>
        <form action={transferMoney} className="form-grid" style={{ marginTop: 10 }}>
          <label className="f">Kaynak kasa<select name="from" required defaultValue="">{[<option key="" value="" disabled>Seçin</option>, ...all.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)]}</select></label>
          <label className="f">Hedef kasa<select name="to" required defaultValue="">{[<option key="" value="" disabled>Seçin</option>, ...all.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)]}</select></label>
          <label className="f">Tutar<input name="amount" type="number" step="0.01" min="0.01" required /></label>
          <F label="Hedefe geçen tutar (para birimi farklıysa)"><input name="toAmount" type="number" step="0.01" min="0" /></F>
          <F label="Tarih"><input name="date" type="date" defaultValue={isoDate(new Date())} /></F>
          <F label="Dekont no"><input name="docNo" /></F>
          <label className="f">Açıklama<input name="note" placeholder="Örn. bankaya yatırıldı" /></label>
          <div className="wide"><Submit className="primary">Aktar</Submit></div>
        </form>
      </details>
    </>
  );
}
