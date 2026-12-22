// [MÜŞTERİ 10b.23] Bakım sözleşmeleri listesi.
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, tl } from "@/lib/format";
import { PageHead, Card, Table, Empty, Badge } from "@/components/ui";
import { CONTRACT_BADGE, CONTRACT_STATUS } from "@/lib/service-core";

export default async function Sozlesmeler({ searchParams }: { searchParams: Promise<{ q?: string; durum?: string }> }) {
  await requirePerm("maintenance.manage");
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const durum = sp.durum && sp.durum in CONTRACT_STATUS ? sp.durum : sp.durum === "TUMU" ? "" : "AKTIF";
  const today = new Date(new Date().setHours(0, 0, 0, 0));
  const where: Prisma.MaintenanceContractWhereInput = {
    ...(durum ? { status: durum } : {}),
    ...(q ? { OR: [{ contractNo: { contains: q, mode: "insensitive" } }, { title: { contains: q, mode: "insensitive" } }, { customer: { name: { contains: q, mode: "insensitive" } } }] } : {}),
  };
  const rows = await db.maintenanceContract.findMany({ where, orderBy: [{ nextDueAt: { sort: "asc", nulls: "last" } }], take: 500, include: { customer: { select: { id: true, name: true } }, _count: { select: { devices: true } } } });
  const users = await db.user.findMany({ where: { id: { in: [...new Set(rows.flatMap((r) => [r.technicianId, r.responsibleId]).filter((x): x is string => !!x))] } }, select: { id: true, name: true } });
  const nm = (id: string | null) => users.find((x) => x.id === id)?.name ?? "—";
  return (
    <>
      <PageHead title="Bakım sözleşmeleri" sub="Sözleşme bedeli başlangıç tarihinde müşterinin hesabına borç yazılır; sonraki bakım tarihi Periyodik servis bakım listesine düşer.">
        <Link className="btn" href="/periyodik-bakim">Periyodik servis bakım</Link>
        <Link className="btn primary" href="/periyodik-bakim/sozlesmeler/yeni">Bakım sözleşmesi ekle</Link>
      </PageHead>
      <form className="inline" method="get" style={{ marginBottom: 10 }}>
        <input name="q" defaultValue={q} placeholder="Sözleşme no, konu ya da müşteri" style={{ minWidth: 260 }} />
        <select name="durum" defaultValue={durum || "TUMU"}><option value="TUMU">Tümü</option>{Object.entries(CONTRACT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button className="btn">Listele</button>
      </form>
      <Card>
        {rows.length === 0 ? <Empty add={!q && !sp.durum ? { href: "/periyodik-bakim/sozlesmeler/yeni", label: "İlk bakım sözleşmesini ekle" } : null}>{!q && !sp.durum ? "Henüz bakım sözleşmesi yok. Müşteriyle yapılan düzenli bakım anlaşmaları burada listelenir." : "Sözleşme yok."}</Empty> : (
          <Table head={["No", "Müşteri", "Konu", "Dönem", "Periyot", "Sonraki bakım", "Bedel", "Personel", "Durum"]}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/periyodik-bakim/sozlesmeler/${r.id}`}>{r.contractNo}</Link></td>
                <td><Link href={`/musteriler/${r.customer.id}`}>{r.customer.name}</Link></td>
                <td>{r.title ?? "—"}{r._count.devices ? <span className="small muted"> · {r._count.devices} cihaz</span> : null}</td>
                <td>{d(r.startDate)} – {r.endDate ? d(r.endDate) : "süresiz"}</td>
                <td>{r.periodMonths} ay</td>
                <td>{r.nextDueAt ? <span style={r.nextDueAt < today && r.status === "AKTIF" ? { color: "var(--bad)" } : undefined}>{d(r.nextDueAt)}</span> : "—"}</td>
                <td className="r">{tl(r.amount)}</td>
                <td>{nm(r.technicianId)}</td>
                <td><Badge kind={CONTRACT_BADGE[r.status] || undefined}>{CONTRACT_STATUS[r.status] ?? r.status}</Badge></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
