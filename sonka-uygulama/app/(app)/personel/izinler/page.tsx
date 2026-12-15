import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n } from "@/lib/format";
import { fullName, hrTabs, LEAVE_TYPES, leaveStatus, trYear } from "@/lib/hr";
import { PageHead, Card, SubTabs, Table, Empty } from "@/components/ui";

/** [MÜŞTERİ 13b.6-7] İzin takibi: personel bazında hak / kullanılan / kalan ve yılın izin kayıtları */
export default async function Izinler({ searchParams }: { searchParams: Promise<{ yil?: string }> }) {
  const u = await requirePerm("hr.view", "hr.manage", "hr.salary");
  const sp = await searchParams;
  const year = /^\d{4}$/.test(sp.yil ?? "") ? Number(sp.yil) : trYear();
  const from = new Date(`${year}-01-01T00:00:00+03:00`), to = new Date(`${year + 1}-01-01T00:00:00+03:00`);
  const emps = await db.employee.findMany({ where: { OR: [{ active: true }, { leaves: { some: { startDate: { gte: from, lt: to } } } }] }, include: { leaves: { where: { startDate: { gte: from, lt: to } }, orderBy: { startDate: "asc" } }, department: { select: { name: true } } }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }] });
  const all = emps.flatMap((e) => e.leaves.map((l) => ({ ...l, name: fullName(e), employeeId: e.id }))).sort((a, b) => +b.startDate - +a.startDate);
  const now = new Date();
  const onLeave = all.filter((l) => l.startDate <= now && l.endDate >= new Date(now.getTime() - 86400000));
  const sumType = (list: typeof all, t: string) => list.filter((l) => l.type === t).reduce((s, l) => s + n(l.days), 0);
  return (
    <>
      <PageHead title="İzinler" sub="Yıllık izin hakkı personel kartında elle girilir (yasal süre çalışma yılına göre değişir). İzin, personel kartından girilir." />
      <SubTabs items={hrTabs(u)} active="/personel/izinler" />
      <div className="inline" style={{ marginBottom: 12 }}><Link className="btn sm" href={`/personel/izinler?yil=${year - 1}`}>‹</Link><b>{year}</b><Link className="btn sm" href={`/personel/izinler?yil=${year + 1}`}>›</Link></div>
      {onLeave.length && year === trYear(now) ? <div className="warnbox">Bugün izinde: {onLeave.map((l) => `${l.name} (${LEAVE_TYPES[l.type]}, ${d(l.endDate)} dahil)`).join(" · ")}</div> : null}
      <Card title="İzin durumu">
        {emps.length === 0 ? <Empty>Personel yok.</Empty> : (
          <Table head={["Personel", <span key="h" className="r">Yıllık hak</span>, <span key="k" className="r">Kullanılan</span>, <span key="l" className="r">Kalan</span>, <span key="m" className="r">Mazeret</span>, <span key="r" className="r">Raporlu</span>, <span key="u" className="r">Ücretsiz</span>]}>
            {emps.map((e) => {
              const st = leaveStatus(e, e.leaves, year);
              return <tr key={e.id}><td><Link href={`/personel/${e.id}`}>{fullName(e)}</Link>{e.department ? <span className="small muted"> · {e.department.name}</span> : null}</td><td className="r">{st.right}</td><td className="r">{st.used}</td><td className={`r ${st.left < 0 ? "neg" : ""}`}><b>{st.left}</b></td><td className="r">{sumType(e.leaves.map((l) => ({ ...l, name: "", employeeId: "" })), "MAZERET") || "—"}</td><td className="r">{sumType(e.leaves.map((l) => ({ ...l, name: "", employeeId: "" })), "RAPOR") || "—"}</td><td className="r">{sumType(e.leaves.map((l) => ({ ...l, name: "", employeeId: "" })), "UCRETSIZ") || "—"}</td></tr>;
            })}
          </Table>
        )}
        <p className="small muted">Devreden izin kart üzerindeki &quot;devreden izin&quot; alanıdır; yıl sonunda kalan izni yeni yıla elle aktarın.</p>
      </Card>
      <Card title={`${year} izin kayıtları`}>
        {all.length === 0 ? <Empty>Kayıt yok.</Empty> : (
          <Table head={["Personel", "Tür", "Başlangıç", "Bitiş", <span key="g" className="r">Gün</span>, "Not"]}>
            {all.map((l) => <tr key={l.id}><td><Link href={`/personel/${l.employeeId}`}>{l.name}</Link></td><td>{LEAVE_TYPES[l.type] ?? l.type}</td><td>{d(l.startDate)}</td><td>{d(l.endDate)}</td><td className="r">{n(l.days)}</td><td className="small">{l.note}</td></tr>)}
          </Table>
        )}
      </Card>
    </>
  );
}
