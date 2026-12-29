import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, showPhone } from "@/lib/format";
import { fmtDur, TOPIC } from "@/lib/pbx";
import { PageHead, Card, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { saveCallNote } from "@/app/actions/pbx";
import { PbxNav } from "../../nav";
import { jl } from "@/lib/jsonList";
import { KeepForm } from "@/components/keep-form";

export default async function Arama({ params }: { params: Promise<{ id: string }> }) {
  await requirePerm("pbx.recordings");
  const { id } = await params;
  const c = await db.call.findUnique({ where: { id }, include: { customer: { select: { id: true, name: true } } } });
  if (!c) notFound();
  const listens = await db.callRecordingListen.findMany({ where: { callId: id }, orderBy: { at: "desc" }, take: 50 });
  const ids = [...new Set([...jl(c.ringingUserIds), c.answeredByUserId, ...listens.map((l) => l.userId)].filter(Boolean) as string[])];
  const users = await db.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } });
  const name = (x: string | null) => users.find((u) => u.id === x)?.name ?? "—";
  const number = c.direction === "IN" ? c.fromNumber : c.toNumber;
  return (
    <>
      <PageHead title={`${c.direction === "IN" ? "Gelen" : "Giden"} arama · ${dt(c.startedAt)}`} sub={showPhone(number)} />
      <PbxNav active="/santral/aramalar" />
      <Card title="Arama">
        <div className="form-grid">
          <F label="Müşteri"><span>{c.customer ? <Link href={`/musteriler/${c.customer.id}`}>{c.customer.name}</Link> : <>Kayıtsız numara · <Link href={`/musteriler/yeni?phone=${number}`}>Müşteri olarak ekle</Link></>}</span></F>
          <F label="Kime çaldı"><span>{jl(c.ringingUserIds).map(name).join(", ") || "—"}</span></F>
          <F label="Kim açtı"><span>{name(c.answeredByUserId)}</span></F>
          <F label="Çalma süresi"><span>{fmtDur(c.ringSeconds)}</span></F>
          <F label="Konuşma süresi"><span>{fmtDur(c.talkSeconds)}</span></F>
          {c.customer ? <div className="wide"><Link className="btn" href={`/is-emirleri/yeni?customerId=${c.customer.id}`}>Servis aç</Link></div> : null}
        </div>
      </Card>
      <Card title="Ses kaydı">
        {c.recordingUrl ? <audio controls preload="none" src={`/api/santral/kayit/${c.id}`} style={{ width: "100%" }}>Tarayıcınız ses oynatmıyor.</audio> : <p className="small muted">Bu aramanın ses kaydı yok.</p>}
        <p className="small"><b>Ses kaydını dinleyenler:</b> {listens.length ? listens.map((l) => `${name(l.userId)} (${dt(l.at)})`).join(", ") : "—"}</p>
      </Card>
      <Card title="Görüşme notu">
        <KeepForm action={saveCallNote} className="form-grid">
          <input type="hidden" name="id" value={c.id} />
          <F label="Konu"><select name="topic" defaultValue={c.topic ?? ""}><option value="">—</option>{Object.entries(TOPIC).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></F>
          <F label="Not" wide><textarea name="note" rows={3} defaultValue={c.note ?? ""} /></F>
          {c.customer ? <label className="small wide"><input type="checkbox" name="toCustomer" defaultChecked /> Notu müşteri kartına da ekle</label> : null}
          <div className="wide"><Submit className="primary">Notu kaydet</Submit></div>
        </KeepForm>
      </Card>
    </>
  );
}
