import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { isoDate, parseDate } from "@/lib/format";
import { addDays, dayStart } from "@/lib/finance";
import { fmtDur, MAINT_CALL, SAT_CALL, TOPIC } from "@/lib/pbx";
import { PageHead, Card, Stat, Table, Empty, F, Stub } from "@/components/ui";
import { PbxNav } from "../nav";

export default async function Raporlar({ searchParams }: { searchParams: Promise<{ bas?: string; bit?: string }> }) {
  await requirePerm("pbx.recordings");
  const sp = await searchParams;
  const today = dayStart(new Date());
  const first = new Date(`${isoDate(today).slice(0, 7)}-01T00:00:00+03:00`);
  const from = parseDate(sp.bas ?? "") ?? first;
  const to = addDays(parseDate(sp.bit ?? "") ?? today, 1);
  const range = { gte: from, lt: to };
  const [calls, mNotes, sTasks, users] = await Promise.all([
    db.call.findMany({ where: { startedAt: range }, select: { direction: true, answered: true, talkSeconds: true, ringSeconds: true, topic: true, answeredByUserId: true, line: true, startedAt: true, fromNumber: true, toNumber: true } }),
    db.maintenanceCallNote.groupBy({ by: ["result"], where: { createdAt: range }, _count: true }),
    db.callTask.groupBy({ by: ["result"], where: { kind: "SATISFACTION", result: { not: null }, updatedAt: range }, _count: true }),
    db.user.findMany({ select: { id: true, name: true } }),
  ]);
  const inc = calls.filter((c) => c.direction === "IN"), out = calls.filter((c) => c.direction === "OUT");
  const ans = inc.filter((c) => c.answered);
  const talked = calls.filter((c) => c.answered);
  const talk = talked.reduce((s, c) => s + (c.talkSeconds ?? 0), 0);
  const pct = (a: number, b: number) => (b ? `%${Math.round((a / b) * 100)}` : "—");
  const count = <K extends string>(rows: { k: K | null }[]) => { const m = new Map<string, number>(); for (const r of rows) if (r.k) m.set(r.k, (m.get(r.k) ?? 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const byUser = users.map((u) => { const mine = calls.filter((c) => c.answeredByUserId === u.id); return { u, inAns: mine.filter((c) => c.direction === "IN").length, out: mine.filter((c) => c.direction === "OUT").length, talk: mine.reduce((s, c) => s + (c.talkSeconds ?? 0), 0), n: mine.length }; }).filter((x) => x.n);
  const byLine = count(calls.map((c) => ({ k: c.line })));
  const top = count(calls.map((c) => ({ k: c.direction === "IN" ? c.fromNumber : c.toNumber }))).slice(0, 10);
  return (
    <>
      <PageHead title="Santral raporları" />
      <PbxNav active="/santral/raporlar" />
      <Card>
        <form className="form-grid">
          <F label="Başlangıç"><input type="date" name="bas" defaultValue={isoDate(from)} /></F>
          <F label="Bitiş"><input type="date" name="bit" defaultValue={isoDate(addDays(to, -1))} /></F>
          <div className="wide"><button className="btn primary">Göster</button></div>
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
      <Stub>“Kaçan çağrılara geri dönüş” ve “Personel performansı” (görüşmenin 7 gün içinde işe / satışa dönmesi) tabloları kopyada hesaplanmıyor.</Stub>
      <div className="grid g3">
        <Card title="Görüşme konuları">{count(calls.map((c) => ({ k: c.topic }))).length ? <Table head={["Konu", "Görüşme"]}>{count(calls.map((c) => ({ k: c.topic }))).map(([k, v]) => <tr key={k}><td>{TOPIC[k]}</td><td>{v}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
        <Card title="Bakım aramaları">{mNotes.length ? <Table head={["Sonuç", "Adet"]}>{mNotes.map((r) => <tr key={r.result}><td>{MAINT_CALL[r.result]}</td><td>{r._count}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
        <Card title="Memnuniyet aramaları">{sTasks.length ? <Table head={["Sonuç", "Adet"]}>{sTasks.map((r) => <tr key={r.result}><td>{SAT_CALL[r.result!] ?? r.result}</td><td>{r._count}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
      </div>
      <Card title="Personele göre">{byUser.length ? <Table head={["Personel", "Gelen cevapladı", "Giden", "Toplam konuşma", "Ortalama"]}>{byUser.map((x) => <tr key={x.u.id}><td>{x.u.name}</td><td>{x.inAns}</td><td>{x.out}</td><td>{fmtDur(x.talk)}</td><td>{fmtDur(x.talk / x.n)}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
      <div className="grid g2">
        <Card title="Hatlara göre">{byLine.length ? <Table head={["Hat", "Arama"]}>{byLine.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
        <Card title="En çok görüşülen numaralar">{top.length ? <Table head={["Numara", "Arama"]}>{top.map(([k, v]) => <tr key={k}><td>{k}</td><td>{v}</td></tr>)}</Table> : <Empty>Kayıt yok.</Empty>}</Card>
      </div>
    </>
  );
}
