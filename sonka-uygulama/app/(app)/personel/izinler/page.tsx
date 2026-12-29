import Link from "next/link";
import { can, requirePerm } from "@/lib/auth";
import { saveLeaveRight } from "@/app/actions/hr";
import { Submit } from "@/components/client";
import { db } from "@/lib/db";
import { d, n } from "@/lib/format";
import { firstLeaveDates, fullName, hrTabs, LEAVE_TYPES, leaveStatus, trYear } from "@/lib/hr";
import { PageHead, Card, SubTabs, Table, Empty } from "@/components/ui";
import { NumInput } from "@/components/num-input";
import { KeepForm } from "@/components/keep-form";

/** [MÜŞTERİ 13b.6-7] İzin takibi: personel bazında hak / kullanılan / kalan ve yılın izin kayıtları */
export default async function Izinler({ searchParams }: { searchParams: Promise<{ yil?: string }> }) {
  const u = await requirePerm("hr.view", "hr.manage", "hr.salary");
  const sp = await searchParams;
  const year = /^\d{4}$/.test(sp.yil ?? "") ? Number(sp.yil) : trYear();
  const from = new Date(`${year}-01-01T00:00:00+03:00`), to = new Date(`${year + 1}-01-01T00:00:00+03:00`);
  const emps = await db.employee.findMany({ where: { OR: [{ active: true }, { leaves: { some: { startDate: { gte: from, lt: to } } } }] }, include: { leaves: { where: { startDate: { gte: from, lt: to } }, orderBy: { startDate: "asc" } } }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }] });
  const firsts = await firstLeaveDates(emps.map((e) => e.id));
  const all = emps.flatMap((e) => e.leaves.map((l) => ({ ...l, name: fullName(e), employeeId: e.id }))).sort((a, b) => +b.startDate - +a.startDate);
  const now = new Date();
  const onLeave = all.filter((l) => l.startDate <= now && l.endDate >= new Date(now.getTime() - 86400000));
  const edit = can(u, "hr.manage");
  const sumType = (list: typeof all, t: string) => list.filter((l) => l.type === t).reduce((s, l) => s + n(l.days), 0);
  return (
    <>
      <PageHead title="İzinler" sub="Yıllık izin hakkı aşağıdaki tabloda Düzenle ile ya da personel kartında değiştirilir (yasal süre çalışma yılına göre değişir). İzin, personel kartından girilir." />
      <SubTabs items={await hrTabs()} active="/personel/izinler" />
      <div className="inline" style={{ marginBottom: 12 }}><Link className="btn sm" href={`/personel/izinler?yil=${year - 1}`}>‹</Link><b>{year}</b><Link className="btn sm" href={`/personel/izinler?yil=${year + 1}`}>›</Link></div>
      {onLeave.length && year === trYear(now) ? <div className="warnbox">Bugün izinde: {onLeave.map((l) => `${l.name} (${LEAVE_TYPES[l.type]}, ${d(l.endDate)} dahil)`).join(" · ")}</div> : null}
      <Card title="İzin durumu">
        {emps.length === 0 ? <Empty>Personel yok.</Empty> : (
          <Table head={["Personel", <span key="h" className="r">Yıllık hak</span>, <span key="k" className="r">Kullanılan</span>, <span key="l" className="r">Kalan</span>, <span key="m" className="r">Mazeret</span>, <span key="r" className="r">Raporlu</span>, <span key="u" className="r">Ücretsiz</span>, ...(edit ? [""] : [])]}>
            {emps.map((e) => {
              const st = leaveStatus(e, e.leaves, year, firsts.get(e.id) ?? null);
              return <tr key={e.id}><td><Link href={`/personel/${e.id}`}>{fullName(e)}</Link></td><td data-label="Yıllık hak" className="r">{n(e.annualLeaveDays as never)}{st.carry ? <div className="small muted">+ {st.carry} devreden</div> : null}</td><td data-label="Kullanılan" className="r">{st.used}</td><td data-label="Kalan" className={`r ${st.left < 0 ? "neg" : ""}`}><b>{st.left}</b></td><td data-label="Mazeret" className="r">{sumType(e.leaves.map((l) => ({ ...l, name: "", employeeId: "" })), "MAZERET") || "—"}</td><td data-label="Raporlu" className="r">{sumType(e.leaves.map((l) => ({ ...l, name: "", employeeId: "" })), "RAPOR") || "—"}</td><td data-label="Ücretsiz" className="r">{sumType(e.leaves.map((l) => ({ ...l, name: "", employeeId: "" })), "UCRETSIZ") || "—"}</td>{edit ? <td>
                <details><summary className="btn sm">Düzenle</summary>
                  <KeepForm action={saveLeaveRight} className="inline" style={{ marginTop: 6, flexWrap: "nowrap" }}>
                    <input type="hidden" name="id" value={e.id} />
                    <label className="small">Yıllık hak (gün) <NumInput kind="qty" name="annualLeaveDays" defaultValue={n(e.annualLeaveDays as never)} style={{ width: 72 }} required /></label>
                    <Submit className="sm primary">Kaydet</Submit>
                  </KeepForm>
                </details>
              </td> : null}</tr>;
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
