import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, n, tl } from "@/lib/format";
import { monthBounds, monthLabel, validMonth } from "@/lib/finance";
import { fullName, hrTabs, MOVE_TYPES } from "@/lib/hr";
import { PageHead, Card, SubTabs, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { accrueSalaries } from "@/app/actions/hr";
import { KeepForm } from "@/components/keep-form";

/** [MÜŞTERİ 13b.1, 13c.1] Maaş ve ödemeler: ayın toplu maaş tahakkuku ve tüm personel hareketleri (ödeme geçmişi) */
export default async function PersonelOdemeler({ searchParams }: { searchParams: Promise<{ ay?: string; tur?: string; p?: string }> }) {
  const u = await requirePerm("hr.salary");
  const sp = await searchParams;
  const month = validMonth(sp.ay);
  const b = monthBounds(month);
  const tur = sp.tur && MOVE_TYPES[sp.tur] ? sp.tur : "";
  const [moves, emps] = await Promise.all([
    db.employeeMovement.findMany({ where: { period: month, ...(tur ? { type: tur } : {}), ...(sp.p ? { employeeId: sp.p } : {}) }, include: { employee: { select: { id: true, firstName: true, lastName: true } } }, orderBy: [{ date: "desc" }, { createdAt: "desc" }] }),
    db.employee.findMany({ select: { id: true, firstName: true, lastName: true }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }] }),
  ]);
  const qs = (o: Record<string, string>) => `?${new URLSearchParams(Object.entries({ ay: month, tur, p: sp.p ?? "", ...o }).filter(([, v]) => v)).toString()}`;
  const sum = (f: (t: string) => boolean) => moves.filter((m) => f(m.type)).reduce((s, m) => s + n(m.amount), 0);
  return (
    <>
      <PageHead title="Maaş ve ödemeler" sub="Maaş tahakkuku personelin alacağına yazılır; ödeme ve avans kasadan / bankadan düşer. Tek tek işlemler personel kartından yapılır."><Link className="btn" href={`/personel/odemeler/excel${qs({})}`}>Excel&apos;e aktar</Link></PageHead>
      <SubTabs items={await hrTabs()} active="/personel/odemeler" />
      <div className="inline" style={{ marginBottom: 12, flexWrap: "wrap" }}>
        <Link className="btn sm" href={qs({ ay: b.prev })}>‹</Link><b>{monthLabel(month)}</b><Link className="btn sm" href={qs({ ay: b.next })}>›</Link>
        <KeepForm action={accrueSalaries}><input type="hidden" name="month" value={month} /><Submit className="sm primary" confirm={`${monthLabel(month)} maaşları tahakkuk edilsin mi? Bu ay tahakkuku olan personel atlanır.`}>{monthLabel(month)} maaşlarını tahakkuk et</Submit></KeepForm>
      </div>
      <form className="inline" style={{ marginBottom: 12 }}>
        <input type="hidden" name="ay" value={month} />
        <select name="p" defaultValue={sp.p ?? ""}><option value="">Tüm personel</option>{emps.map((e) => <option key={e.id} value={e.id}>{fullName(e)}</option>)}</select>
        <select name="tur" defaultValue={tur}><option value="">Tüm hareketler</option>{Object.entries(MOVE_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
        <button className="btn sm">Filtrele</button>
      </form>
      <Card title={`${monthLabel(month)} hareketleri`} right={<span className="small">Hak {tl(sum((t) => MOVE_TYPES[t]?.owed === 1))} · ödeme {tl(sum((t) => t === "ODEME"))} · avans {tl(sum((t) => t === "AVANS"))}</span>}>
        {moves.length === 0 ? <Empty>Bu dönemde hareket yok.</Empty> : (
          <Table head={["Tarih", "Personel", "Tür", <span key="a" className="r">Tutar</span>, "Açıklama"]}>
            {moves.map((m) => <tr key={m.id}><td>{d(m.date)}</td><td><Link href={`/personel/${m.employee.id}`}>{fullName(m.employee)}</Link></td><td>{MOVE_TYPES[m.type]?.label ?? m.type}</td><td className="r">{tl(m.amount)}</td><td className="small">{[m.hours ? `${n(m.hours)} saat` : null, m.note].filter(Boolean).join(" · ")}</td></tr>)}
          </Table>
        )}
      </Card>
    </>
  );
}
