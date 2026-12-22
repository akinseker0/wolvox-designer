import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { d, tl } from "@/lib/format";
import { requirePartner } from "@/lib/partnerPortal";
import { OPEN } from "@/lib/wo";
import { PageHead, Card, Table, Empty, WoBadge } from "@/components/ui";

const TABS: [string, string][] = [["", "Tüm servisler"], ["acik", "Açık"], ["yapilan", "Yapılan"], ["iptal", "İptal"]];

export default async function OrtakIsler({ searchParams }: { searchParams: Promise<{ durum?: string; q?: string; sayfa?: string }> }) {
  const { partner } = await requirePartner();
  const sp = await searchParams;
  const where: Prisma.WorkOrderWhereInput = { partnerId: partner.id };
  if (sp.durum === "acik") where.status = { in: OPEN };
  else if (sp.durum === "yapilan") where.status = { in: ["DONE", "COMPLETED"] };
  else if (sp.durum === "iptal") where.status = "CANCELLED";
  const q = sp.q?.trim();
  if (q) {
    const no = Number(q.replace(/\D/g, ""));
    where.OR = [{ customer: { name: { contains: q, mode: "insensitive" } } }, { customer: { phone: { contains: q.replace(/\D/g, "") || q } } }, ...(no ? [{ orderNo: no }] : [])];
  }
  const page = Math.max(1, Number(sp.sayfa) || 1);
  const [count, rows] = await Promise.all([
    db.workOrder.count({ where }),
    db.workOrder.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * 50, take: 50, select: { id: true, orderNo: true, status: true, scheduledAt: true, totalAmount: true, customer: { select: { name: true } }, service: { select: { name: true } }, technician: { select: { name: true } }, address: { select: { district: true } } } }),
  ]);
  const qs = (o: Record<string, string | undefined>) => { const u = new URLSearchParams(); const m = { durum: sp.durum, q: sp.q, ...o }; for (const [k, v] of Object.entries(m)) if (v) u.set(k, v); const s = u.toString(); return `/ortak/isler${s ? `?${s}` : ""}`; };
  return (
    <>
      <PageHead title="Servisler" sub="Açtığınız servisler merkeze düşer, personeli firma atar."><Link className="btn primary" href="/ortak/isler/yeni">Yeni servis</Link></PageHead>
      <div className="inline" style={{ marginBottom: 12, flexWrap: "wrap" }}>
        <span className="pills">{TABS.map(([k, l]) => <Link key={k} className={(sp.durum ?? "") === k ? "on" : ""} href={qs({ durum: k || undefined, sayfa: undefined })}>{l}</Link>)}</span>
        <form className="inline" action="/ortak/isler">{sp.durum ? <input type="hidden" name="durum" value={sp.durum} /> : null}<input name="q" defaultValue={q} placeholder="Müşteri, telefon ya da servis no" /><button>Ara</button></form>
      </div>
      <Card title={`${count} servis`}>
        {rows.length ? (
          <Table head={["Servis no", "Müşteri", "İlçe", "Servis türü", "Plan", "Personel", "Tutar", "Durum"]}>
            {rows.map((w) => <tr key={w.id}><td><Link href={`/ortak/isler/${w.id}`}>{w.orderNo}</Link></td><td>{w.customer.name}</td><td>{w.address?.district ?? ""}</td><td>{w.service.name}</td><td>{d(w.scheduledAt)}</td><td>{w.technician?.name ?? "Merkez"}</td><td className="r">{tl(w.totalAmount)}</td><td><WoBadge status={w.status} /></td></tr>)}
          </Table>
        ) : <Empty>Bu süzgeçte servis yok.</Empty>}
        {count > 50 ? <div className="inline" style={{ marginTop: 8 }}>{page > 1 ? <Link className="btn sm" href={qs({ sayfa: String(page - 1) })}>‹ Önceki</Link> : null}<span className="small muted">Sayfa {page} / {Math.ceil(count / 50)}</span>{page * 50 < count ? <Link className="btn sm" href={qs({ sayfa: String(page + 1) })}>Sonraki ›</Link> : null}</div> : null}
      </Card>
    </>
  );
}
