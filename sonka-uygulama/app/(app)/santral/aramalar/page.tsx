import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt, isoDate, parseDate, showPhone } from "@/lib/format";
import { addDays } from "@/lib/finance";
import { fmtDur, TOPIC } from "@/lib/pbx";
import { PageHead, Card, Table, Empty, F } from "@/components/ui";
import { PbxNav } from "../nav";

type SP = { bas?: string; bit?: string; yon?: string; durum?: string; personel?: string; hat?: string; q?: string };

export default async function Aramalar({ searchParams }: { searchParams: Promise<SP> }) {
  await requirePerm("pbx.recordings");
  const sp = await searchParams;
  const from = parseDate(sp.bas ?? "");
  const to = parseDate(sp.bit ?? "");
  const where: Prisma.CallWhereInput = {
    ...(from || to ? { startedAt: { ...(from ? { gte: from } : {}), ...(to ? { lt: addDays(to, 1) } : {}) } } : {}),
    ...(sp.yon === "IN" || sp.yon === "OUT" ? { direction: sp.yon } : {}),
    ...(sp.durum === "ANSWERED" ? { answered: true } : sp.durum === "MISSED" ? { answered: false } : sp.durum === "REC" ? { recordingUrl: { not: null } } : sp.durum === "KNOWN" ? { customerId: { not: null } } : sp.durum === "UNKNOWN" ? { customerId: null } : {}),
    ...(sp.personel ? { answeredByUserId: sp.personel } : {}),
    ...(sp.hat ? { line: sp.hat } : {}),
    ...(sp.q ? { OR: [{ fromNumber: { contains: sp.q.replace(/\D/g, "") || sp.q } }, { toNumber: { contains: sp.q.replace(/\D/g, "") || sp.q } }, { customer: { name: { contains: sp.q, mode: "insensitive" } } }] } : {}),
  };
  const [rows, users, lines] = await Promise.all([
    db.call.findMany({ where, orderBy: { startedAt: "desc" }, take: 500, include: { customer: { select: { id: true, name: true } } } }),
    db.user.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.call.findMany({ where: { line: { not: null } }, distinct: ["line"], select: { line: true } }),
  ]);
  const uname = new Map(users.map((x) => [x.id, x.name]));
  return (
    <>
      <PageHead title="Aramalar" sub="Santralden çekilen arama kayıtları." />
      <PbxNav active="/santral/aramalar" />
      <Card>
        <form className="form-grid">
          <F label="Başlangıç"><input type="date" name="bas" defaultValue={sp.bas ?? ""} /></F>
          <F label="Bitiş"><input type="date" name="bit" defaultValue={sp.bit ?? isoDate(new Date())} /></F>
          <F label="Yön"><select name="yon" defaultValue={sp.yon ?? ""}><option value="">Tümü</option><option value="IN">Gelen</option><option value="OUT">Giden</option></select></F>
          <F label="Durum"><select name="durum" defaultValue={sp.durum ?? ""}><option value="">Tümü</option><option value="ANSWERED">Cevaplanan</option><option value="MISSED">Cevapsız / açılmadı</option><option value="REC">Ses kaydı olan</option><option value="KNOWN">Kayıtlı müşteri</option><option value="UNKNOWN">Kayıtsız numara</option></select></F>
          <F label="Personel"><select name="personel" defaultValue={sp.personel ?? ""}><option value="">Herkes</option>{users.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></F>
          <F label="Hat"><select name="hat" defaultValue={sp.hat ?? ""}><option value="">Tüm hatlar</option>{lines.map((l) => <option key={l.line} value={l.line!}>{l.line}</option>)}</select></F>
          <F label="Müşteri / numara"><input name="q" defaultValue={sp.q ?? ""} placeholder="Ad ya da numara" /></F>
          <div className="wide inline"><button className="btn primary">Göster</button><Link className="btn" href="/santral/aramalar">Temizle</Link></div>
        </form>
      </Card>
      <p className="small">{rows.length} arama · {rows.filter((r) => r.answered).length} cevaplanan · {rows.filter((r) => !r.answered).length} cevapsız / açılmadı · Toplam konuşma {fmtDur(rows.reduce((s, r) => s + (r.talkSeconds ?? 0), 0))}</p>
      <Card>
        {rows.length === 0 ? <Empty>Bu süzgeçle arama yok.</Empty> : (
          <Table head={["Tarih", "Yön", "Numara", "Müşteri", "Hat", "Açan", "Çalma", "Konuşma", "Konu"]}>
            {rows.map((c) => (
              <tr key={c.id}>
                <td><Link href={`/santral/aramalar/${c.id}`}>{dt(c.startedAt)}</Link></td>
                <td>{c.line === "PORTAL" ? "Beni arayın talebi (portal)" : c.direction === "IN" ? "Gelen" : "Giden"}{c.line !== "PORTAL" && !c.answered ? <span className="small" style={{ color: "var(--bad)" }}> · {c.direction === "IN" ? "cevapsız" : "açılmadı"}</span> : null}</td>
                <td>{showPhone(c.direction === "IN" ? c.fromNumber : c.toNumber)}</td>
                <td>{c.customer ? <Link href={`/musteriler/${c.customer.id}`}>{c.customer.name}</Link> : <span className="muted">Kayıtsız</span>}</td>
                <td>{c.line ?? "—"}</td><td>{c.answeredByUserId ? uname.get(c.answeredByUserId) ?? "—" : "—"}</td>
                <td>{fmtDur(c.ringSeconds)}</td><td>{fmtDur(c.talkSeconds)}</td><td>{c.topic ? TOPIC[c.topic] : ""}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
