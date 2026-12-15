import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { tl } from "@/lib/format";
import { monthBounds, monthLabel, validMonth } from "@/lib/finance";
import { balancesByEmployee, fullName, hrTabs, personnelCost } from "@/lib/hr";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";

/** [MÜŞTERİ 13c.2-3] Aylık personel maliyeti ve avans / ödenecek bakiyeleri */
export default async function PersonelRapor({ searchParams }: { searchParams: Promise<{ ay?: string }> }) {
  const u = await requirePerm("hr.salary");
  const month = validMonth((await searchParams).ay);
  const b = monthBounds(month);
  const [rows, emps, bal] = await Promise.all([personnelCost(month), db.employee.findMany({ select: { id: true, firstName: true, lastName: true, active: true } }), balancesByEmployee()]);
  const tot = (k: "salary" | "prim" | "overtime" | "expense" | "sgk" | "earnings" | "total") => rows.reduce((s, r) => s + r[k], 0);
  const open = emps.map((e) => ({ ...e, ...(bal.get(e.id) ?? { owed: 0, advance: 0 }) })).filter((e) => Math.abs(e.owed) > 0.009 || e.advance > 0.009).sort((a, z) => z.advance - a.advance || z.owed - a.owed);
  return (
    <>
      <PageHead title="Personel raporu" sub="Maliyet, o aya yazılan maaş, prim, ek ödeme, fazla mesai, personel masrafı, SGK / işveren maliyeti ve o ay oluşan iş / satış hakedişlerinden oluşur."><Link className="btn" href={`/personel/rapor/excel?ay=${month}`}>Excel</Link></PageHead>
      <SubTabs items={hrTabs(u)} active="/personel/rapor" />
      <div className="inline" style={{ marginBottom: 12 }}><Link className="btn sm" href={`/personel/rapor?ay=${b.prev}`}>‹</Link><b>{monthLabel(month)}</b><Link className="btn sm" href={`/personel/rapor?ay=${b.next}`}>›</Link></div>
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="red" label={`${monthLabel(month)} personel maliyeti`} value={tl(tot("total"))} />
        <Stat color="orange" label="Toplam açık avans" value={tl(open.reduce((s, e) => s + e.advance, 0))} />
        <Stat color="blue" label="Toplam ödenecek" value={tl(open.reduce((s, e) => s + Math.max(0, e.owed), 0))} />
      </div>
      <Card title="Aylık personel maliyeti">
        {rows.length === 0 ? <Empty>Personel yok.</Empty> : (
          <Table head={["Personel", <span key="1" className="r">Maaş</span>, <span key="2" className="r">Prim / ek</span>, <span key="3" className="r">Fazla mesai</span>, <span key="4" className="r">Masraf</span>, <span key="5" className="r">SGK / işveren</span>, <span key="6" className="r">Hakediş</span>, <span key="7" className="r">Toplam</span>]}
            foot={<tr><td><b>Toplam</b></td><td className="r">{tl(tot("salary"))}</td><td className="r">{tl(tot("prim"))}</td><td className="r">{tl(tot("overtime"))}</td><td className="r">{tl(tot("expense"))}</td><td className="r">{tl(tot("sgk"))}</td><td className="r">{tl(tot("earnings"))}</td><td className="r"><b>{tl(tot("total"))}</b></td></tr>}>
            {rows.map((r) => <tr key={r.id}><td><Link href={`/personel/${r.id}`}>{r.name}</Link>{r.department ? <span className="small muted"> · {r.department}</span> : null}</td><td className="r">{tl(r.salary)}</td><td className="r">{tl(r.prim)}</td><td className="r">{tl(r.overtime)}</td><td className="r">{tl(r.expense)}</td><td className="r">{tl(r.sgk)}</td><td className="r">{tl(r.earnings)}</td><td className="r"><b>{tl(r.total)}</b></td></tr>)}
          </Table>
        )}
      </Card>
      <Card title="Avans ve ödenecek bakiyeleri (bugün)">
        {open.length === 0 ? <Empty>Açık bakiye yok.</Empty> : (
          <Table head={["Personel", <span key="a" className="r">Açık avans</span>, <span key="o" className="r">Ödenecek</span>]}>
            {open.map((e) => <tr key={e.id}><td><Link href={`/personel/${e.id}`}>{fullName(e)}</Link>{e.active ? null : <span className="small muted"> · ayrıldı</span>}</td><td className="r">{tl(e.advance)}</td><td className={`r ${e.owed < 0 ? "neg" : ""}`}>{tl(e.owed)}</td></tr>)}
          </Table>
        )}
      </Card>
    </>
  );
}
