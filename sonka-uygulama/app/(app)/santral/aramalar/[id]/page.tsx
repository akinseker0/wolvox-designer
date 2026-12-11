import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, showPhone } from "@/lib/format";
import { fmtDur, TOPIC } from "@/lib/pbx";
import { PageHead, Card, F, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveCallNote } from "@/app/actions/pbx";
import { PbxNav } from "../../nav";

export default async function Arama({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("pbx.recordings");
  const { id } = await params;
  const c = await db.call.findUnique({ where: { id }, include: { customer: { select: { id: true, name: true } } } });
  if (!c) notFound();
  const ids = [...new Set([...c.ringingUserIds, c.answeredByUserId].filter(Boolean) as string[])];
  const [users, listens] = await Promise.all([
    db.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } }),
    db.callRecordingListen.findMany({ where: { callId: id }, orderBy: { at: "desc" } }),
  ]);
  const name = (x: string | null) => users.find((u) => u.id === x)?.name ?? "—";
  const number = c.direction === "IN" ? c.fromNumber : c.toNumber;
  return (
    <>
      <PageHead title={`${c.direction === "IN" ? "Gelen" : "Giden"} arama · ${dt(c.startedAt)}`} sub={showPhone(number)} />
      <PbxNav active="/santral/aramalar" />
      <Card title="Arama">
        <div className="form-grid">
          <F label="Müşteri"><span>{c.customer ? <Link href={`/musteriler/${c.customer.id}`}>{c.customer.name}</Link> : <>Kayıtsız numara · <Link href={`/musteriler/yeni?phone=${number}`}>Müşteri olarak ekle</Link></>}</span></F>
          <F label="Kime çaldı"><span>{c.ringingUserIds.map(name).join(", ") || "—"}</span></F>
          <F label="Kim açtı"><span>{name(c.answeredByUserId)}</span></F>
          <F label="Çalma süresi"><span>{fmtDur(c.ringSeconds)}</span></F>
          <F label="Konuşma süresi"><span>{fmtDur(c.talkSeconds)}</span></F>
          {c.customer ? <div className="wide"><Link className="btn" href={`/is-emirleri/yeni?customerId=${c.customer.id}`}>Yeni iş emri</Link></div> : null}
        </div>
      </Card>
      <Card title="Ses kaydı">
        {c.recordingUrl ? <Stub>Ses kaydı santralde duruyor; kopya santrale bağlanmadığı için oynatılamaz.</Stub> : <p className="small muted">Bu aramanın ses kaydı yok.</p>}
        <p className="small"><b>Ses kaydını dinleyenler:</b> {listens.length ? listens.map((l) => dt(l.at)).join(", ") : "—"}</p>
      </Card>
      <Card title="Görüşme notu">
        <form action={saveCallNote} className="form-grid">
          <input type="hidden" name="id" value={c.id} />
          <F label="Konu"><select name="topic" defaultValue={c.topic ?? ""}><option value="">—</option>{Object.entries(TOPIC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></F>
          <F label="Not" wide><textarea name="note" rows={3} defaultValue={c.note ?? ""} /></F>
          <div className="wide"><Submit className="primary">Notu kaydet</Submit></div>
        </form>
      </Card>
    </>
  );
}
