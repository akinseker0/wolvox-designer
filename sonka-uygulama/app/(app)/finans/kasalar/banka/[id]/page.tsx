import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { notFound, redirect } from "next/navigation";
import { can, requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, money, n, tl } from "@/lib/format";
import { balanceBefore, finTabs, period, periodQs, rangeWhere } from "@/lib/finance";
import { BANK_KIND } from "@/lib/bank-labels";
import { posRows } from "@/lib/bank";
import { rateOf } from "@/lib/fx";
import { PageHead, Card, SubTabs, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { FisForm } from "@/components/fis-form";
import { importBankStatement, transferMoney } from "@/app/actions/bank";
import { PeriodNav } from "../../../period-nav";
import { MovementTable } from "../../../movements";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

type SP = Record<string, string | undefined>;

export default async function BankaHareket({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  const u = await requirePerm("finance.allCash");
  const { id } = await params;
  const sp = await searchParams;
  const bank = await db.bankAccount.findUnique({ where: { id }, include: { parent: { select: { id: true, name: true } }, children: { select: { id: true, name: true, currency: true } }, posDevices: { select: { id: true, name: true } }, loans: { where: { closedAt: null }, select: { id: true, name: true } } } });
  if (!bank) notFound();
  if (bank.kind === "KREDI_KARTI") redirect(`/finans/kredi-kartlari/${bank.id}`);
  const p = period(sp);
  const qs = periodQs(sp);
  const path = `/finans/kasalar/banka/${id}`;
  const cur = bank.currency;
  const [moves, start, total, reversals, boxes, banks, childBal] = await Promise.all([
    db.cashMovement.findMany({ where: { bankAccountId: id, createdAt: rangeWhere(p) }, include: { user: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 1000 }),
    balanceBefore({ bankAccountId: id }, p.from),
    db.cashMovement.aggregate({ _sum: { amount: true }, where: { bankAccountId: id } }),
    db.cashMovement.findMany({ where: { bankAccountId: id, kind: "IADE", refType: { in: ["CashMovement", "AccountMovement"] } }, select: { refId: true } }),
    db.cashbox.findMany({ where: { type: "CENTER", active: true }, select: { id: true, name: true } }),
    db.bankAccount.findMany({ where: { kind: { not: "KREDI_KARTI" }, closedAt: null, NOT: { id } }, select: { id: true, name: true, currency: true }, orderBy: { name: "asc" } }),
    db.cashMovement.groupBy({ by: ["bankAccountId"], _sum: { amount: true }, where: { bankAccountId: { in: bank.children.map((c) => c.id) } } }),
  ]);
  const reversed = new Set(reversals.map((r) => r.refId!).filter(Boolean));
  const bal = n(total._sum.amount);
  const rate = cur === "TRY" ? 1 : await rateOf(cur);
  const inSum = moves.filter((m) => n(m.amount) > 0).reduce((s, m) => s + n(m.amount), 0);
  const outSum = moves.filter((m) => n(m.amount) < 0).reduce((s, m) => s - n(m.amount), 0);
  const limit = bank.creditLimit != null ? n(bank.creditLimit) : null;
  // POS blokesi: valörü gelmemiş kart çekimleri (komisyon düşülmüş)
  const blocked = bank.posDevices.length ? (await Promise.all(bank.posDevices.map((x) => posRows({ from: new Date(Date.now() - 120 * 86400000) }, x.id)))).flat().filter((r) => r.blocked).reduce((s, r) => s + r.net, 0) : 0;
  const back = qs ? `${path}?${qs}` : path;
  const exp = (fmt: string) => `${path}/disa-aktar?${[qs, fmt ? `bicim=${fmt}` : ""].filter(Boolean).join("&")}`;
  const targets = [...boxes.map((b) => ({ id: `box:${b.id}`, name: `${b.name} (TL)` })), ...banks.map((b) => ({ id: `bank:${b.id}`, name: `${b.name} (${b.currency})` }))];
  return (
    <>
      <PageHead title={bank.name} sub={`${[bank.bankName, BANK_KIND[bank.kind] ?? bank.kind, cur, bank.iban].filter(Boolean).join(" · ")}. Bakiye sistemden geçen hareketlerle izlenir, gerçek banka bakiyesi değildir.`}>
        <a className="btn" href={exp("")}>Excel&apos;e aktar</a>
        <a className="btn" href={exp("pdf")} target="_blank" rel="noreferrer">PDF</a>
        {can(u, "settings.bankPos") ? <Link className="btn" href={`/finans/bankalar/${bank.id}`}>Düzenle</Link> : null}
        <Link className="btn" href={qs ? `/finans/bankalar?${qs}` : "/finans/bankalar"}>Tüm bankalar</Link>
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/bankalar" />
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <div className="stat"><div className="v">{money(bal, cur)}</div><div className="l">İzlenen bakiye{cur !== "TRY" ? (rate ? ` · ${tl(bal * rate)}` : " · kur yok") : ""}</div></div>
        <div className="stat"><div className="v pos">{money(inSum, cur)}</div><div className="l">Dönemde giren</div></div>
        <div className="stat"><div className="v neg">{money(outSum, cur)}</div><div className="l">Dönemde çıkan</div></div>
        {limit != null ? <div className="stat"><div className="v">{money(limit + bal, cur)}</div><div className="l">Kullanılabilir (limit {money(limit, cur)})</div></div>
          : blocked > 0 ? <div className="stat"><div className="v">{tl(blocked)}</div><div className="l">POS blokesinde (valörü gelmemiş)</div></div> : null}
      </div>
      {bank.parent || bank.children.length || bank.loans.length || bank.posDevices.length ? (
        <Card>
          <div className="small">
            {bank.parent ? <div>Ana hesap: <Link href={`/finans/kasalar/banka/${bank.parent.id}`}>{bank.parent.name}</Link></div> : null}
            {bank.children.length ? <div>Alt hesaplar: {bank.children.map((c, i) => <span key={c.id}>{i ? " · " : ""}<Link href={`/finans/kasalar/banka/${c.id}`}>{c.name}</Link> {money(childBal.find((x) => x.bankAccountId === c.id)?._sum.amount ?? 0, c.currency)}</span>)}</div> : null}
            {bank.posDevices.length ? <div>Kartla ödeme alınıyor · <Link href={`/finans/pos?pos=${bank.posDevices[0].id}`}>POS raporu</Link>{blocked > 0 && limit != null ? ` · blokede ${tl(blocked)}` : ""}</div> : null}
            {bank.loans.length ? <div>Açık krediler: {bank.loans.map((l, i) => <span key={l.id}>{i ? " · " : ""}<Link href={`/finans/krediler/${l.id}`}>{l.name}</Link></span>)}</div> : null}
            {bank.openedAt ? <div>Açılış {d(bank.openedAt)}{bank.closedAt ? ` · kapanış ${d(bank.closedAt)}` : ""}</div> : null}
          </div>
        </Card>
      ) : null}
      <details className="card">
        <summary><b>Banka fişi</b> <span className="small muted">havale, EFT, masraf, komisyon, faiz</span></summary>
        <div style={{ marginTop: 10 }}><FisForm target={`bank:${id}`} kind="bank" back={back} currency={cur} /></div>
      </details>
      <details className="card">
        <summary><b>Aktarım / döviz alış-satış</b> <span className="small muted">bu hesaptan başka hesaba ya da kasaya</span></summary>
        <KeepForm action={transferMoney} className="form-grid" style={{ marginTop: 10 }}>
          <input type="hidden" name="from" value={`bank:${id}`} />
          <input type="hidden" name="back" value={back} />
          <F label="Hedef"><select name="to" required defaultValue=""><option value="" disabled>Seçin</option>{targets.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></F>
          <F label={`Çıkan tutar (${cur})`}><NumInput kind="money" name="amount" min="0.01" required /></F>
          <F label="Hedefe geçen tutar (para birimi farklıysa)"><NumInput kind="money" name="toAmount" min="0" /></F>
          <F label="Tarih"><input name="date" type="date" defaultValue={isoDate(new Date())} /></F>
          <F label="Dekont no"><input name="docNo" /></F>
          <F label="Açıklama"><input name="note" /></F>
          <div className="wide"><Submit className="primary">Aktar</Submit></div>
          <p className="small muted wide">Ör. TL hesaptan 10.000 ₺ çıkıp dolar hesabına 290 $ geçtiyse döviz alışı olarak yazılır; kur ikisinden hesaplanır (34,48).</p>
        </KeepForm>
      </details>
      <details className="card">
        <summary><b>Ekstre aktar</b> <span className="small muted">internet şubesinden alınan ekstre</span></summary>
        <KeepForm action={importBankStatement} className="form-grid" style={{ marginTop: 10 }}>
          <input type="hidden" name="bankAccountId" value={id} />
          <input type="hidden" name="back" value={back} />
          <F label="CSV dosyası"><input type="file" name="file" accept=".csv,.txt,text/csv,text/plain" /></F>
          <F label="ya da satırları yapıştırın" wide><textarea name="rows" rows={5} placeholder={"15.12.2026;Gelen havale ABC Ltd;12.500,00\n16.12.2026;EFT ücreti;-8,50"} /></F>
          <div className="wide"><Submit className="primary">Aktar</Submit></div>
          <p className="small muted wide">Her satır: tarih; açıklama; tutar (giriş artı, çıkış eksi). Excel&apos;den kopyalanan sekmeli satırlar da okunur. Aynı gün ve aynı tutarda sistemde zaten olan hareket ikinci kez yazılmaz. Bankayla doğrudan bağlantı (açık bankacılık) yoktur.</p>
        </KeepForm>
      </details>
      <PeriodNav path={path} p={p} />
      <Card title="Hareketler" right={<span className="small muted">Dönem başı {money(start, cur)} · dönem sonu {money(start + inSum - outSum, cur)}</span>}>
        <MovementTable rows={moves} sort={sp.sira ?? "tarih_desc"} base={back} currency={cur} reversed={reversed} back={back} />
      </Card>
    </>
  );
}
