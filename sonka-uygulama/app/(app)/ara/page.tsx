import Link from "next/link";
import { requireUser, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, normPhone, showPhone } from "@/lib/format";
import { MENU } from "@/lib/menu";
import { PageHead, Card, WoBadge, Empty } from "@/components/ui";

// Detaylı arama (00-genel-iskelet.md): müşteri + iş emri, en çok 12'şer; teknisyen yalnız kendi işlerinde arar.
export default async function AraPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const u = await requireUser();
  const q = ((await searchParams).q ?? "").trim();
  const ph = normPhone(q);
  const asNum = /^\d+$/.test(q) ? Number(q) : null;
  const canCust = can(u, "customers.view");
  const ownOnly = !can(u, "workorders.viewAll");
  const customers = q.length >= 2 && canCust
    ? await db.customer.findMany({
        where: {
          deletedAt: null,
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            ...(ph && ph.length >= 3 ? [{ phone: { contains: ph } }, { phone2: { contains: ph } }] : []),
            ...(asNum ? [{ customerNo: asNum }] : []),
            { addresses: { some: { OR: [{ district: { contains: q, mode: "insensitive" } }, { city: { contains: q, mode: "insensitive" } }] } } },
          ],
        },
        include: { addresses: { where: { isPrimary: true }, take: 1 } },
        take: 12,
      })
    : [];
  const wos = q.length >= 2 && can(u, "workorders.viewAll", "workorders.own")
    ? await db.workOrder.findMany({
        where: {
          ...(ownOnly ? { technicianId: u.id } : {}),
          OR: [
            ...(asNum ? [{ orderNo: asNum }] : []),
            { customer: { name: { contains: q, mode: "insensitive" } } },
            ...(ph && ph.length >= 3 ? [{ customer: { phone: { contains: ph } } }] : []),
          ],
        },
        include: { customer: true, service: true },
        orderBy: { createdAt: "desc" },
        take: 12,
      })
    : [];
  const pages = q.length >= 2 ? MENU.filter((m) => m.label.toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr")) && (m.perms.length === 0 || can(u, ...m.perms))) : [];
  return (
    <>
      <PageHead title={`"${q}" için tüm sonuçlar`} sub="En az 2 karakter. Telefon boşluklu ya da boşluksuz eşleşir." />
      {pages.length ? <Card title="Sayfalar ve işlemler">{pages.map((p) => <div key={p.key}><Link href={p.href}>{p.label}</Link></div>)}</Card> : null}
      <div className="grid g2">
        <Card title="Müşteriler">
          {customers.length === 0 ? (
            <Empty>Kayıt bulunamadı. {can(u, "customers.edit") ? <Link href="/musteriler/yeni">Yeni müşteri ekle</Link> : null}</Empty>
          ) : customers.map((c) => (
            <div key={c.id} style={{ padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
              <Link href={`/musteriler/${c.id}`}><b>{c.name}</b></Link>
              <div className="small muted">No {c.customerNo ?? "—"} · {showPhone(c.phone)} · {c.addresses[0]?.district ?? ""}</div>
            </div>
          ))}
        </Card>
        <Card title="İş emirleri">
          {wos.length === 0 ? <Empty>Kayıt bulunamadı.</Empty> : wos.map((w) => (
            <div key={w.id} style={{ padding: "6px 0", borderBottom: "1px solid var(--line)" }}>
              <Link href={`/is-emirleri/${w.id}`}><b>#{w.orderNo}</b></Link> {w.customer.name} · {w.service.name} · {d(w.createdAt)} <WoBadge status={w.status} />
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}
