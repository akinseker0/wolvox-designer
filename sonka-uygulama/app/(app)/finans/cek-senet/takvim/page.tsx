import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dayStart, isoDate, tl } from "@/lib/format";
import { OPEN_STATUSES, isOwn, remaining } from "@/lib/cheque";
import { PageHead, Card, Stat, Table } from "@/components/ui";
import { CekSenetNav } from "../nav";

const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

/** Vade takvimi: açık çek / senetlerin ay görünümü; her gün alınacak (müşteri evrakı) ve ödenecek (kendi evrakımız) toplamı. */
export default async function VadeTakvimi({ searchParams }: { searchParams: Promise<{ ay?: string }> }) {
  const u = await requirePerm("ceksenet.view", "ceksenet.manage");
  const sp = await searchParams;
  const now = isoDate(new Date());
  const ay = /^\d{4}-\d{2}$/.test(sp.ay ?? "") ? sp.ay! : now.slice(0, 7);
  const [y, m] = ay.split("-").map(Number);
  const first = dayStart(`${ay}-01`);
  const nextAy = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  const prevAy = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  const end = dayStart(`${nextAy}-01`);
  const today = dayStart();
  const [rows, overdue] = await Promise.all([
    db.cheque.findMany({ where: { status: { in: OPEN_STATUSES }, dueDate: { gte: first, lt: end } }, select: { id: true, docType: true, dueDate: true, amount: true, paidAmount: true, isCollateral: true } }),
    db.cheque.findMany({ where: { status: { in: OPEN_STATUSES }, dueDate: { lt: today } }, select: { docType: true, amount: true, paidAmount: true } }),
  ]);
  type Day = { inSum: number; inCnt: number; outSum: number; outCnt: number };
  const byDay = new Map<string, Day>();
  for (const c of rows) {
    const k = isoDate(c.dueDate);
    const x = byDay.get(k) ?? { inSum: 0, inCnt: 0, outSum: 0, outCnt: 0 };
    if (isOwn(c.docType)) { x.outSum += remaining(c); x.outCnt++; } else { x.inSum += remaining(c); x.inCnt++; }
    byDay.set(k, x);
  }
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // pazartesi başlar
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => `${ay}-${String(i + 1).padStart(2, "0")}`)];
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const tot = [...byDay.values()].reduce((a, x) => ({ inSum: a.inSum + x.inSum, inCnt: a.inCnt + x.inCnt, outSum: a.outSum + x.outSum, outCnt: a.outCnt + x.outCnt }), { inSum: 0, inCnt: 0, outSum: 0, outCnt: 0 });
  const odIn = overdue.filter((c) => !isOwn(c.docType)), odOut = overdue.filter((c) => isOwn(c.docType));
  const sumR = (l: { amount: unknown; paidAmount: unknown }[]) => l.reduce((a, c) => a + remaining(c), 0);
  const list = (day: string) => `/finans/cek-senet?durum=acik&vade1=${day}&vade2=${day}`;
  const cellStyle = { border: "1px solid var(--line, #e3e7ee)", borderRadius: 6, padding: 6, minHeight: 74, verticalAlign: "top" as const };
  return (
    <>
      <PageHead title="Vade takvimi" sub="Açık çek ve senetler vadelerine göre. Alınacak: müşteri evrakı (portföyde ya da bankada). Ödenecek: kendi çek ve senetlerimiz.">
        <Link className="btn" href={`/finans/cek-senet/takvim?ay=${prevAy}`}>‹ {MONTHS[(m + 10) % 12]}</Link>
        <Link className="btn" href="/finans/cek-senet/takvim">Bu ay</Link>
        <Link className="btn" href={`/finans/cek-senet/takvim?ay=${nextAy}`}>{MONTHS[m % 12]} ›</Link>
      </PageHead>
      <CekSenetNav u={u} active="/finans/cek-senet/takvim" />
      <div className="grid g4" style={{ marginBottom: 14 }}>
        <Stat color="green" label={`${MONTHS[m - 1]} ${y} alınacak (${tot.inCnt} evrak)`} value={tl(tot.inSum)} href={`/finans/cek-senet?tur=musteri&vade1=${ay}-01&vade2=${ay}-${String(days).padStart(2, "0")}`} />
        <Stat color="orange" label={`${MONTHS[m - 1]} ${y} ödenecek (${tot.outCnt} evrak)`} value={tl(tot.outSum)} href={`/finans/cek-senet?tur=kendi&vade1=${ay}-01&vade2=${ay}-${String(days).padStart(2, "0")}`} />
        <Stat color="blue" label="Ay net (alınacak − ödenecek)" value={tl(tot.inSum - tot.outSum)} />
        <Stat color="red" label={`Vadesi geçmiş açık evrak (${overdue.length})`} value={`${tl(sumR(odIn))} / ${tl(sumR(odOut))}`} href={`/finans/cek-senet?vade2=${isoDate(new Date(today.getTime() - 1))}`} />
      </div>
      <Card title={`${MONTHS[m - 1]} ${y}`}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 4, tableLayout: "fixed", minWidth: 640 }}>
            <thead><tr>{DAYS.map((x) => <th key={x} className="small muted" style={{ textAlign: "left" }}>{x}</th>)}<th className="small muted" style={{ textAlign: "right" }}>Hafta</th></tr></thead>
            <tbody>
              {weeks.map((w, i) => {
                const ws = w.reduce((a, day) => { const x = day ? byDay.get(day) : undefined; return { inSum: a.inSum + (x?.inSum ?? 0), outSum: a.outSum + (x?.outSum ?? 0) }; }, { inSum: 0, outSum: 0 });
                return (
                  <tr key={i}>
                    {w.map((day, j) => {
                      if (!day) return <td key={j} />;
                      const x = byDay.get(day);
                      const isToday = day === now;
                      return (
                        <td key={j} style={{ ...cellStyle, ...(isToday ? { outline: "2px solid var(--accent, #3b82f6)" } : {}) }}>
                          <div className="small"><b>{Number(day.slice(8))}</b></div>
                          {x ? (
                            <Link href={list(day)} className="small" style={{ display: "block", textDecoration: "none" }}>
                              {x.inCnt ? <div className="pos">+{tl(x.inSum)} <span className="muted">({x.inCnt})</span></div> : null}
                              {x.outCnt ? <div className="neg">−{tl(x.outSum)} <span className="muted">({x.outCnt})</span></div> : null}
                            </Link>
                          ) : null}
                        </td>
                      );
                    })}
                    <td className="small r" style={{ verticalAlign: "top", paddingTop: 8 }}>{ws.inSum ? <div className="pos">+{tl(ws.inSum)}</div> : null}{ws.outSum ? <div className="neg">−{tl(ws.outSum)}</div> : null}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="small muted">Bir güne tıklayınca o günün evrakları listelenir. Teminat evrakı da alınacaklara dahildir.</p>
      </Card>
      {byDay.size ? (
        <Card title="Gün toplamları">
          <Table head={["Gün", <span key="a" className="r">Alınacak</span>, <span key="o" className="r">Ödenecek</span>, <span key="n" className="r">Net</span>]} foot={<>Ay toplamı: alınacak <b>{tl(tot.inSum)}</b> · ödenecek <b>{tl(tot.outSum)}</b></>}>
            {[...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, x]) => (
              <tr key={day}>
                <td><Link href={list(day)}>{day.split("-").reverse().join(".")}</Link></td>
                <td className="r">{x.inCnt ? `${tl(x.inSum)} (${x.inCnt})` : "—"}</td>
                <td className="r">{x.outCnt ? `${tl(x.outSum)} (${x.outCnt})` : "—"}</td>
                <td className="r">{tl(x.inSum - x.outSum)}</td>
              </tr>
            ))}
          </Table>
        </Card>
      ) : null}
    </>
  );
}
