import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, tl } from "@/lib/format";
import { finTabs, monthLabel, period, periodQs, rangeWhere } from "@/lib/finance";
import { cardSummaries } from "@/lib/cards";
import { PageHead, Card, SubTabs, Table, Empty, Badge } from "@/components/ui";
import { PeriodNav } from "../period-nav";

type SP = Record<string, string | undefined>;

/** Firma kredi kartları (Wolvox KREDI_KARTI): borç, limit, son ekstre, gelecek taksitler ve kart × kategori harcama raporu. */
export default async function KrediKartlari({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("finance.allCash");
  const sp = await searchParams;
  const p = period({ ...sp, donem: sp.donem ?? "ay" });
  const cards = await cardSummaries();
  const spend = cards.length ? await db.cardTransaction.groupBy({
    by: ["bankAccountId", "category"], _sum: { amount: true },
    where: { kind: { in: ["HARCAMA", "IADE", "FAIZ_MASRAF"] }, date: rangeWhere(p) },
  }) : [];
  const months = new Map<string, number>();
  for (const c of cards) for (const f of c.future) months.set(f.month, (months.get(f.month) ?? 0) + f.amount);
  const fut = [...months.entries()].sort(([a], [b]) => a.localeCompare(b));
  const name = (id: string) => cards.find((c) => c.id === id)?.name ?? "—";
  const spendTotal = spend.reduce((s, r) => s + n(r._sum.amount), 0);
  const debt = cards.reduce((s, c) => s + c.debt, 0), lastLeft = cards.reduce((s, c) => s + c.lastLeft, 0);
  return (
    <>
      <PageHead title="Kredi kartları" sub="Firmanın kredi kartları: harcama, taksit, iade ve borç ödemesi. Kart numarası tutulmaz, yalnız son 4 hane görünür.">
        {cards.length ? <a className="btn" href={`/finans/kredi-kartlari/disa-aktar?${periodQs({ ...sp, donem: sp.donem ?? "ay" })}`}>Excel</a> : null}
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/kredi-kartlari" />
      {cards.length === 0 ? (
        <Card><Empty>Kredi kartı tanımlı değil. Ayarlar → Banka hesapları bölümünde yeni banka hesabı açıp türünü “Kredi kartı” seçin; kesim ve son ödeme gününü yazın.</Empty></Card>
      ) : (
        <>
          <div className="grid g3" style={{ marginBottom: 14 }}>
            <div className="stat"><div className="v">{tl(debt)}</div><div className="l">Toplam kart borcu (gelecek taksitler dahil)</div></div>
            <div className="stat"><div className="v">{tl(lastLeft)}</div><div className="l">Kesilen ekstrelerden ödenmemiş</div></div>
            <div className="stat"><div className="v">{tl(fut.reduce((s, [, v]) => s + v, 0))}</div><div className="l">Gelecek aylara düşen taksitler</div></div>
          </div>
          <Card title="Kartlar">
            <Table head={["Kart", <span key="b" className="r">Borç</span>, <span key="l" className="r">Limit</span>, <span key="k" className="r">Kullanılabilir</span>, "Son ekstre", <span key="o" className="r">Ödenecek</span>, "Son ödeme"]} foot={`${cards.length} kart`}>
              {cards.map((c) => (
                <tr key={c.id}>
                  <td><Link href={`/finans/kredi-kartlari/${c.id}`}>{c.name}</Link>{c.last4 ? <span className="small muted"> · •••• {c.last4}</span> : null}{c.closed ? <> <Badge>Kapalı</Badge></> : null}</td>
                  <td className="r">{tl(c.debt)}</td>
                  <td className="r">{c.limit ? tl(c.limit) : "—"}</td>
                  <td className={`r ${c.available != null && c.available < 0 ? "neg" : ""}`}>{c.available != null ? tl(c.available) : "—"}</td>
                  <td>{monthLabel(c.lastMonth)}</td>
                  <td className="r">{tl(c.lastLeft)}</td>
                  <td className={c.overdue ? "neg" : ""}>{d(c.lastDue)}{c.overdue ? " · gecikti" : c.lastLeft > 0 ? "" : " · ödendi"}</td>
                </tr>
              ))}
            </Table>
          </Card>
          {fut.length ? (
            <Card title="Gelecek aylara düşen taksitler">
              <Table head={["Ekstre ayı", <span key="t" className="r">Tutar</span>]}>
                {fut.map(([m, v]) => <tr key={m}><td>{monthLabel(m)}</td><td className="r">{tl(v)}</td></tr>)}
              </Table>
            </Card>
          ) : null}
          <Card title="Kart × kategori harcama">
            <PeriodNav path="/finans/kredi-kartlari" p={p} />
            {spend.length === 0 ? <Empty>Bu dönemde kart harcaması yok.</Empty> : (
              <Table head={["Kart", "Kategori", <span key="t" className="r">Tutar</span>]} foot={`Toplam ${tl(spendTotal)} · taksitli harcama alış tarihinde tam tutarıyla sayılır`}>
                {spend.sort((a, b) => n(b._sum.amount) - n(a._sum.amount)).map((r) => (
                  <tr key={`${r.bankAccountId}-${r.category}`}><td>{name(r.bankAccountId)}</td><td>{r.category ?? <span className="muted">Kategorisiz</span>}</td><td className="r">{tl(r._sum.amount)}</td></tr>
                ))}
              </Table>
            )}
          </Card>
        </>
      )}
    </>
  );
}
