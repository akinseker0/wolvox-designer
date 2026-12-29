import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, showPhone, tl } from "@/lib/format";
import { balancesByEmployee, firstLeaveDates, fullName, hrTabs, leaveStatus, trYear } from "@/lib/hr";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";

/** [MÜŞTERİ 13a] Personel listesi */
export default async function Personel({ searchParams }: { searchParams: Promise<{ q?: string; durum?: string }> }) {
  const u = await requirePerm("hr.view", "hr.manage", "hr.salary");
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 60);
  const durum = sp.durum === "ayrilan" ? "ayrilan" : sp.durum === "tumu" ? "tumu" : "aktif";
  const where: Prisma.EmployeeWhereInput = {
    ...(durum === "aktif" ? { active: true } : durum === "ayrilan" ? { active: false } : {}),
    ...(q ? { OR: [{ firstName: { contains: q } }, { lastName: { contains: q } }, { code: { contains: q } }, { title: { contains: q } }, { mobile: { contains: q.replace(/\D/g, "") || q } }] } : {}),
  };
  const money = can(u, "hr.salary");
  const year = trYear();
  const [list] = await Promise.all([
    db.employee.findMany({ where, include: { user: { select: { name: true } }, leaves: { where: { type: "YILLIK", startDate: { gte: new Date(`${year}-01-01T00:00:00+03:00`) } }, select: { type: true, days: true, startDate: true } }, _count: { select: { assets: { where: { returnedAt: null } } } } }, orderBy: [{ firstName: "asc" }, { lastName: "asc" }], take: 500 }),
  ]);
  const bal = money ? await balancesByEmployee(list.map((e) => e.id)) : new Map();
  const firsts = await firstLeaveDates(list.map((e) => e.id));
  const totOwed = [...bal.values()].reduce((s, b) => s + Math.max(0, b.owed), 0), totAdv = [...bal.values()].reduce((s, b) => s + b.advance, 0);

  return (
    <>
      <PageHead title="Personel" sub="Personel kartları giriş hesabından ayrıdır; girişi olan personel kartına bağlanır.">{can(u, "hr.manage") ? <Link className="btn primary" href="/personel/yeni">Personel ekle</Link> : null}</PageHead>
      <SubTabs items={await hrTabs()} active="/personel" />
      <form className="inline" style={{ marginBottom: 12, flexWrap: "wrap" }}>
        <input name="q" defaultValue={q} placeholder="Ad, sicil, görev, cep" />
        
        <select name="durum" defaultValue={durum}><option value="aktif">Çalışanlar</option><option value="ayrilan">Ayrılanlar</option><option value="tumu">Tümü</option></select>
        <button className="btn sm">Filtrele</button>
      </form>
      {money ? (
        <div className="grid g3" style={{ marginBottom: 14 }}>
          <Stat color="blue" label="Listelenen personel" value={String(list.length)} />
          <Stat color="red" label="Ödenecek (hak − ödeme)" value={tl(totOwed)} />
          <Stat color="orange" label="Açık avans" value={tl(totAdv)} />
        </div>
      ) : null}
      <Card>
        {list.length === 0 ? <Empty add={!q && durum === "aktif" ? { href: "/personel/yeni", label: "İlk personeli ekle" } : null}>{!q && durum === "aktif" ? "Henüz personel yok. Çalışanların bilgileri, izinleri ve ödemeleri burada tutulur." : "Personel yok."}</Empty> : (
          <Table head={["Ad soyad", "Görev", "Cep", "İşe giriş", "Kalan izin", "Zimmet", ...(money ? [<span key="o" className="r">Ödenecek</span>, <span key="a" className="r">Avans</span>] : [])]}>
            {list.map((e) => {
              const b = bal.get(e.id) ?? { owed: 0, advance: 0 };
              const lv = leaveStatus(e, e.leaves, year, firsts.get(e.id) ?? null);
              return (
                <tr key={e.id}>
                  <td><Link href={`/personel/${e.id}`}><b>{fullName(e)}</b></Link>{e.code ? <span className="small muted"> · {e.code}</span> : null}{e.user ? <div className="small muted">Giriş: {e.user.name}</div> : null}{!e.active ? <div className="small warn">Ayrıldı{e.endDate ? ` · ${d(e.endDate)}` : ""}</div> : null}</td>
                  <td>{e.title || "—"}</td>
                  <td>{e.mobile ? showPhone(e.mobile) : "—"}</td>
                  <td>{e.startDate ? d(e.startDate) : "—"}</td>
                  <td className={lv.left < 0 ? "neg" : ""}>{lv.left} gün</td>
                  <td>{e._count.assets || "—"}</td>
                  {money ? <><td className={`r ${b.owed < 0 ? "neg" : ""}`}>{tl(b.owed)}</td><td className="r">{b.advance ? tl(b.advance) : "—"}</td></> : null}
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
