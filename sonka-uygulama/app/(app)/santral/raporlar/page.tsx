import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d as dShow, isoDate, parseDate, showPhone } from "@/lib/format";
import { addDays, dayStart } from "@/lib/finance";
import { fmtDur, MAINT_CALL, SAT_CALL, TOPIC } from "@/lib/pbx";
import { PageHead, Card, Stat, Table, Empty, F } from "@/components/ui";
import { PbxNav } from "../nav";
import { jl } from "@/lib/jsonList";

export default async function Raporlar({ searchParams }: { searchParams: Promise<{ bas?: string; bit?: string }> }) {
  await requirePerm("pbx.recordings");
  const sp = await searchParams;
  const today = dayStart(new Date());
  const first = new Date(`${isoDate(today).slice(0, 7)}-01T00:00:00+03:00`);
  const from = parseDate(sp.bas ?? "") ?? first;
  const to = addDays(parseDate(sp.bit ?? "") ?? today, 1);
  const range = { gte: from, lt: to };
  const [calls, mNotes, sTasks, users] = await Promise.all([
    db.call.findMany({ where: { startedAt: range }, select: { direction: true, answered: true, talkSeconds: true, ringSeconds: true, topic: true, answeredByUserId: true, ringingUserIds: true, line: true, startedAt: true, fromNumber: true, toNumber: true, customerId: true, callbackDoneAt: true, callbackClaimedById: true } }),
    db.maintenanceCallNote.groupBy({ by: ["result"], where: { createdAt: range }, _count: true }),
    db.callTask.groupBy({ by: ["result"], where: { kind: "SATISFACTION", result: { not: null }, updatedAt: range }, _count: true }),
    db.user.findMany({ select: { id: true, name: true } }),
  ]);
  const inc = calls.filter((c) => c.direction === "IN" && c.line !== "PORTAL"), out = calls.filter((c) => c.direction === "OUT");
  const ans = inc.filter((c) => c.answered);
  const talked = calls.filter((c) => c.answered);
  const talk = talked.reduce((s, c) => s + (c.talkSeconds ?? 0), 0);
  const pct = (a: number, b: number) => (b ? `%${Math.round((a / b) * 100)}` : "—");
  const count = <K extends string>(rows: { k: K | null }[]) => { const m = new Map<string, number>(); for (const r of rows) if (r.k) m.set(r.k, (m.get(r.k) ?? 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const name = (id: string | null) => users.find((u) => u.id === id)?.name ?? "—";

  // Kaçan çağrılara geri dönüş: numara bazında ilk kaçan çağrıdan o numarayla ilk görüşmeye ya da "geri arandı" işaretine kadar
  const missed = new Map<string, { at: Date; doneAt: Date | null; claimed: string | null }>();
  for (const c of [...inc].sort((a, b) => +a.startedAt - +b.startedAt)) {
    if (c.answered) continue;
    const m = missed.get(c.fromNumber);
    if (!m) missed.set(c.fromNumber, { at: c.startedAt, doneAt: c.callbackDoneAt, claimed: c.callbackClaimedById });
    else if (c.callbackDoneAt && (!m.doneAt || c.callbackDoneAt < m.doneAt)) { m.doneAt = c.callbackDoneAt; m.claimed = c.callbackClaimedById ?? m.claimed; }
  }
  const nums = [...missed.keys()];
  const later = nums.length ? await db.call.findMany({
    where: { answered: true, startedAt: { gte: from }, OR: [{ direction: "IN", fromNumber: { in: nums } }, { direction: "OUT", toNumber: { in: nums } }] },
    select: { direction: true, fromNumber: true, toNumber: true, startedAt: true, answeredByUserId: true }, orderBy: { startedAt: "asc" },
  }) : [];
  const returns = nums.map((num) => {
    const m = missed.get(num)!;
    const talk = later.find((c) => (c.direction === "IN" ? c.fromNumber : c.toNumber) === num && c.startedAt > m.at);
    const cands = [talk ? { at: talk.startedAt, by: talk.answeredByUserId } : null, m.doneAt ? { at: m.doneAt, by: m.claimed } : null].filter((x): x is { at: Date; by: string | null } => !!x).sort((a, b) => +a.at - +b.at);
    const r = cands[0];
    return { num, sec: r ? (+r.at - +m.at) / 1000 : null, by: r?.by ?? null };
  });
  const back = returns.filter((r) => r.sec !== null).map((r) => r.sec!) .sort((a, b) => a - b);
  const median = back.length ? (back.length % 2 ? back[(back.length - 1) / 2] : (back[back.length / 2 - 1] + back[back.length / 2]) / 2) : 0;

  // Personel performansı: görüştüğü müşterilerden kaçında 7 gün içinde servis ya da satış açıldı
  const talkedCust = talked.filter((c) => c.customerId && c.answeredByUserId);
  const custIds = [...new Set(talkedCust.map((c) => c.customerId!))];
  const [wos, sales] = custIds.length ? await Promise.all([
    db.workOrder.findMany({ where: { customerId: { in: custIds }, createdAt: { gte: from, lt: addDays(to, 7) } }, select: { customerId: true, createdAt: true } }),
    db.sale.findMany({ where: { customerId: { in: custIds }, createdAt: { gte: from, lt: addDays(to, 7) } }, select: { customerId: true, createdAt: true } }),
  ]) : [[], []];
  const opened = [...wos, ...sales];
  const perf = users.map((u) => {
    const mine = talkedCust.filter((c) => c.answeredByUserId === u.id);
    const custs = [...new Set(mine.map((c) => c.customerId!))];
    const conv = custs.filter((cid) => mine.some((c) => c.customerId === cid && opened.some((o) => o.customerId === cid && o.createdAt >= c.startedAt && +o.createdAt - +c.startedAt <= 7 * 86400_000))).length;
    const rets = returns.filter((r) => r.by === u.id && r.sec !== null);
    return { u, custs: custs.length, conv, rets: rets.length, avg: rets.length ? rets.reduce((a, r) => a + r.sec!, 0) / rets.length : null };
  }).filter((x) => x.custs || x.rets);

  const byUser = users.map((u) => {
    const mine = calls.filter((c) => c.answeredByUserId === u.id);
    const rangNo = inc.filter((c) => jl(c.ringingUserIds).includes(u.id) && c.answeredByUserId !== u.id).length;
    const outs = out.filter((c) => c.answeredByUserId === u.id || (jl(c.ringingUserIds).includes(u.id)));
    return { u, inAns: mine.filter((c) => c.direction === "IN").length, rangNo, outOk: outs.filter((c) => c.answered).length, outAll: outs.length, talk: mine.reduce((s, c) => s + (c.talkSeconds ?? 0), 0), n: mine.length };
  }).filter((x) => x.n || x.rangNo || x.outAll);
  const lines = [...new Set(calls.map((c) => c.line).filter((x): x is string => !!x))].map((l) => {
    const li = inc.filter((c) => c.line === l);
    return { l, inN: li.length, ans: li.filter((c) => c.answered).length, outN: out.filter((c) => c.line === l).length };
  }).sort((a, b) => b.inN + b.outN - (a.inN + a.outN));
  const days = [...new Set(calls.map((c) => isoDate(c.startedAt)))].sort().map((k) => {
    const dc = calls.filter((c) => isoDate(c.startedAt) === k);
    return { k, inN: dc.filter((c) => c.direction === "IN").length, miss: dc.filter((c) => c.direction === "IN" && !c.answered).length, outN: dc.filter((c) => c.direction === "OUT").length, talk: dc.reduce((s, c) => s + (c.answered ? c.talkSeconds ?? 0 : 0), 0) };
  });
  const hourOf = (v: Date) => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", hour: "2-digit", hour12: false }).format(v)) % 24;
  const hours = Array.from({ length: 13 }, (_, i) => 8 + i).map((h) => ({ h, n: inc.filter((c) => hourOf(c.startedAt) === h).length }));
  const hourMax = Math.max(1, ...hours.map((x) => x.n));
  const top = count(calls.map((c) => ({ k: c.direction === "IN" ? c.fromNumber : c.toNumber }))).slice(0, 10);
  return (
    <>
      <PageHead title="Santral raporları" />
      <PbxNav active="/santral/raporlar" />
      <Card>
        <form className="form-grid">
          <F label="Başlangıç"><input type="date" name="bas" defaultValue={isoDate(from)} /></F>
          <F label="Bitiş"><input type="date" name="bit" defaultValue={isoDate(addDays(to, -1))} /></F>
          <div className="wide"><button className="btn primary">Filtrele</button></div>
        </form>
      </Card>
      <div className="grid g3">
        <Stat label="Gelen" value={<>{inc.length} <span className="small muted">{ans.length} cevaplandı</span></>} />
        <Stat label="Cevaplanma oranı" value={<>{pct(ans.length, inc.length)} <span className="small muted">{inc.length - ans.length} cevapsız</span></>} color="green" />
        <Stat label="Giden" value={<>{out.length} <span className="small muted">{out.filter((c) => c.answered).length} açıldı</span></>} color="purple" />
        <Stat label="Toplam konuşma" value={<>{fmtDur(talk)} <span className="small muted">{talked.length} görüşme</span></>} />
        <Stat label="Ortalama görüşme" value={fmtDur(talked.length ? talk / talked.length : 0)} />
        <Stat label="Ortalama açılma" value={fmtDur(ans.length ? ans.reduce((s, c) => s + (c.ringSeconds ?? 0), 0) / ans.length : 0)} />
      </div>
      <div className="grid g2">
        <Card title="Kaçan çağrılara geri dönüş">
          {returns.length ? (
            <Table head={["Kaçan çağrı (numara)", "Geri dönülen", "Dönülmeyen", "Ortalama dönüş", "Ortanca", "30 dk içinde"]}>
              <tr><td>{returns.length}</td><td>{back.length} ({pct(back.length, returns.length)})</td><td>{returns.length - back.length}</td><td>{back.length ? human(back.reduce((a, b) => a + b, 0) / back.length) : "—"}</td><td>{back.length ? human(median) : "—"}</td><td>{back.filter((x) => x <= 1800).length} ({pct(back.filter((x) => x <= 1800).length, returns.length)})</td></tr>
            </Table>
          ) : <Empty>Bu aralıkta kaçan çağrı yok.</Empty>}
        </Card>
        <Card title="Personel performansı" right={<span className="small muted">7 gün içinde servis ya da satış</span>}>
          {perf.length ? (
            <Table head={["Personel", "Görüştüğü müşteri", "Servise / satışa dönen", "Dönüşüm", "Kaçan çağrıya dönüş", "Ort. dönüş"]}>
              {perf.map((x) => <tr key={x.u.id}><td>{x.u.name}</td><td>{x.custs}</td><td>{x.conv}</td><td>{pct(x.conv, x.custs)}</td><td>{x.rets}</td><td>{x.avg !== null ? human(x.avg) : "—"}</td></tr>)}
            </Table>
          ) : <Empty>Kayıt yok. Personel adları santralden "kim açtı" bilgisi gelince dolar.</Empty>}
        </Card>
      </div>
      <div className="grid g3">
        <Card title="Görüşme konuları">{count(calls.map((c) => ({ k: c.topic }))).length ? <Table head={["Konu", "Görüşme"]}>{count(calls.map((c) => ({ k: c.topic }))).map(([k, v]) => <tr key={k}><td>{TOPIC[k]}</td><td>{v}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
        <Card title="Bakım aramaları">{mNotes.length ? <Table head={["Sonuç", "Adet"]}>{mNotes.map((r) => <tr key={r.result}><td>{MAINT_CALL[r.result]}</td><td>{r._count}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
        <Card title="Memnuniyet aramaları">{sTasks.length ? <Table head={["Sonuç", "Adet"]}>{sTasks.map((r) => <tr key={r.result}><td>{SAT_CALL[r.result!] ?? r.result}</td><td>{r._count}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
      </div>
      <Card title="Personele göre">{byUser.length ? <Table head={["Personel", "Gelen cevapladı", "Gelen çaldı açmadı", "Giden açılan / toplam", "Toplam konuşma", "Ortalama"]}>{byUser.map((x) => <tr key={x.u.id}><td>{x.u.name}</td><td>{x.inAns}</td><td>{x.rangNo}</td><td>{x.outOk} / {x.outAll}</td><td>{fmtDur(x.talk)}</td><td>{x.n ? fmtDur(x.talk / x.n) : "—"}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
      <Card title="Gün gün">{days.length ? <Table head={["Gün", "Gelen", "Cevapsız", "Giden", "Konuşma"]}>{days.map((x) => <tr key={x.k}><td>{dShow(new Date(`${x.k}T12:00:00+03:00`))}</td><td>{x.inN}</td><td>{x.miss}</td><td>{x.outN}</td><td>{fmtDur(x.talk)}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
      <div className="grid g2">
        <Card title="Hatlara göre">{lines.length ? <Table head={["Hat", "Gelen", "Cevaplanan", "Oran", "Giden"]}>{lines.map((x) => <tr key={x.l}><td>{showPhone(x.l) || x.l}</td><td>{x.inN}</td><td>{x.ans}</td><td>{pct(x.ans, x.inN)}</td><td>{x.outN}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
        <Card title="Gelen aramalar saate göre">{inc.length ? <div className="hour-bars">{hours.map((x) => <div key={x.h} className="hour-bar"><span className="small">{String(x.h).padStart(2, "0")}:00</span><span className="hour-bar-fill" style={{ width: `${(x.n / hourMax) * 100}%` }} /><span className="small">{x.n}</span></div>)}</div> : <Empty>Kayıt yok.</Empty>}</Card>
        <Card title="En çok görüşülen numaralar">{top.length ? <Table head={["Numara", "Arama"]}>{top.map(([k, v]) => <tr key={k}><td>{showPhone(k) || k}</td><td>{v}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
      </div>
    </>
  );
}

/** Geri dönüş süresi: dakika, saat ya da gün olarak */
function human(sec: number): string {
  const m = Math.round(sec / 60);
  if (m < 1) return "1 dk'dan az";
  if (m < 60) return `${m} dk`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} sa ${m % 60 ? `${m % 60} dk` : ""}`.trim();
  return `${Math.floor(h / 24)} gün ${h % 24 ? `${h % 24} sa` : ""}`.trim();
}
