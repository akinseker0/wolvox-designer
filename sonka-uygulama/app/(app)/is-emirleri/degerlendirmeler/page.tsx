import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dt } from "@/lib/format";
import { technicians } from "@/lib/wo";
import { PageHead, Card, Table, Empty } from "@/components/ui";

export const dynamic = "force-dynamic";

/** [MÜŞTERİ 2026-12-29] Müşterinin servis değerlendirmeleri tek listede: tarih, müşteri, teknisyen, yıldız, yorum.
 *  Teknisyene göre süzülür, satıra basınca servis açılır. Bütün servisleri gören (workorders.viewAll) görür; para yok. */
export default async function Degerlendirmeler({ searchParams }: { searchParams: Promise<{ teknisyen?: string }> }) {
  await requirePerm("workorders.viewAll");
  const sp = await searchParams;
  const techs = await technicians();
  const tech = techs.some((t) => t.id === sp.teknisyen) ? sp.teknisyen! : "";
  const rows = await db.serviceRating.findMany({
    where: { stars: { not: null }, ...(tech ? { workOrder: { technicianId: tech } } : {}) },
    orderBy: { ratedAt: "desc" }, take: 500,
    select: { id: true, stars: true, comment: true, ratedAt: true, workOrder: { select: { id: true, customer: { select: { name: true } }, technician: { select: { name: true } } } } },
  });
  return (
    <>
      <PageHead title="Değerlendirmeler" sub="Müşterilerin servis değerlendirmeleri, yeniden eskiye. Satıra basınca servis açılır." />
      <Card>
        <form className="inline" style={{ marginBottom: 10 }}>
          <label className="f" style={{ maxWidth: 280 }}>Teknisyen
            <select name="teknisyen" defaultValue={tech}>
              <option value="">Tümü</option>
              {techs.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
          <button className="btn">Filtrele</button>
        </form>
        {rows.length === 0 ? <Empty>Değerlendirme yok.</Empty> : (
          <Table head={["Tarih", "Müşteri", "Teknisyen", "Yıldız", "Yorum"]} foot={`${rows.length} değerlendirme`} stack>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="nowrap"><Link href={`/is-emirleri/${r.workOrder.id}`}>{r.ratedAt ? dt(r.ratedAt) : "—"}</Link></td>
                <td><Link href={`/is-emirleri/${r.workOrder.id}`}>{r.workOrder.customer.name}</Link></td>
                <td>{r.workOrder.technician?.name ?? "—"}</td>
                <td className="nowrap" aria-label={`${r.stars} yıldız`} title={`${r.stars} / 5`}>{"★".repeat(r.stars ?? 0)}<span className="muted">{"★".repeat(5 - (r.stars ?? 0))}</span></td>
                <td className="small" style={{ textAlign: "left" }}>{r.comment || "—"}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
