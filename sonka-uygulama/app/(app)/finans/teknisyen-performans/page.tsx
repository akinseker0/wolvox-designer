import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { n, tl } from "@/lib/format";
import { addDays, finTabs } from "@/lib/finance";
import { dateRange } from "@/lib/range";
import { EVENT } from "@/lib/wo";
import { PageHead, Card, SubTabs, Table, Empty } from "@/components/ui";

const dur = (ms: number) => { const h = ms / 3600000; return h < 24 ? `${h.toFixed(1).replace(".", ",")} saat` : `${(h / 24).toFixed(1).replace(".", ",")} gün`; };

export default async function TeknisyenPerformans({ searchParams }: { searchParams: Promise<{ bas?: string; bit?: string }> }) {
  const u = await requirePerm("finance.reports");
  const sp = await searchParams;
  const r = dateRange(sp.bas, sp.bit);
  const wos = await db.workOrder.findMany({
    where: { status: { in: ["DONE", "COMPLETED"] }, doneAt: { gte: r.from, lt: r.to }, technicianId: { not: null } },
    select: {
      id: true, technicianId: true, customerId: true, doneAt: true, createdAt: true, totalAmount: true,
      technician: { select: { name: true } },
      history: { where: { type: { in: [EVENT.ASSIGNED, EVENT.POSTPONED] } }, select: { type: true, createdAt: true }, orderBy: { createdAt: "asc" } },
      payments: { where: { reversedAt: null, method: { not: "OPEN" } }, select: { amount: true } },
      earnings: { where: { type: "IS_EMRI" }, select: { amount: true, userId: true } },
    },
  });
  // Tekrar gelen: aynı müşteriye 30 gün içinde yeni iş açılması [ÇIKARIM: bitişten sonraki 30 gün]
  const later = wos.length ? await db.workOrder.findMany({ where: { customerId: { in: [...new Set(wos.map((w) => w.customerId))] }, createdAt: { gt: r.from } }, select: { id: true, customerId: true, createdAt: true } }) : [];
  const m = new Map<string, { name: string; jobs: number; ms: number; timed: number; repeat: number; postpone: number; amount: number; paid: number; earning: number }>();
  for (const w of wos) {
    const k = w.technicianId!;
    const g = m.get(k) ?? { name: w.technician?.name ?? "—", jobs: 0, ms: 0, timed: 0, repeat: 0, postpone: 0, amount: 0, paid: 0, earning: 0 };
    g.jobs++;
    const assigned = [...w.history].reverse().find((e) => e.type === EVENT.ASSIGNED && e.createdAt <= w.doneAt!)?.createdAt ?? w.createdAt;
    g.ms += w.doneAt!.getTime() - assigned.getTime(); g.timed++;
    g.postpone += w.history.filter((e) => e.type === EVENT.POSTPONED).length;
    if (later.some((x) => x.customerId === w.customerId && x.id !== w.id && x.createdAt > w.doneAt! && x.createdAt <= addDays(w.doneAt!, 30))) g.repeat++;
    g.amount += n(w.totalAmount);
    g.paid += w.payments.reduce((s, p) => s + n(p.amount), 0);
    g.earning += w.earnings.filter((e) => e.userId === k).reduce((s, e) => s + n(e.amount), 0);
    m.set(k, g);
  }
  const rows = [...m.values()].sort((a, b) => b.jobs - a.jobs);
  return (
    <>
      <PageHead title="Teknisyen performansı" sub="Seçilen aralıkta bitirilen işler. Süre: teknisyene atandığı andan işi bitirdiği ana kadar. Tekrar gelen: aynı müşteriye 30 gün içinde yeniden iş açılması." />
      <SubTabs items={finTabs(u)} active="/finans/teknisyen-performans" />
      <Card>
        <form className="inline" action="/finans/teknisyen-performans">
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={r.bas} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={r.bit} /></label>
          <button>Göster</button>
        </form>
      </Card>
      <Card>
        {rows.length === 0 ? <Empty>Bu aralıkta bitirilen iş yok.</Empty> : (
          <Table head={["Teknisyen", <span key="1" className="r">Biten iş</span>, <span key="2" className="r">Ort. süre</span>, <span key="3" className="r">Tekrar gelen</span>, <span key="4" className="r">Erteleme</span>, <span key="5" className="r">İş tutarı</span>, <span key="6" className="r">Tahsil edilen</span>, <span key="7" className="r">Tahsilat oranı</span>, <span key="8" className="r">Hakediş</span>]}>
            {rows.map((g) => {
              const rep = g.jobs ? g.repeat / g.jobs : 0, col = g.amount > 0 ? g.paid / g.amount : 1;
              return (
                <tr key={g.name}>
                  <td><b>{g.name}</b></td>
                  <td className="r">{g.jobs}</td>
                  <td className="r">{g.timed ? dur(g.ms / g.timed) : "—"}</td>
                  <td className={`r ${rep > 0.15 ? "neg" : ""}`}>{g.repeat} (%{Math.round(rep * 100)})</td>
                  <td className="r">{g.postpone}</td>
                  <td className="r">{tl(g.amount)}</td>
                  <td className="r">{tl(g.paid)}</td>
                  <td className={`r ${col < 0.8 ? "warn" : ""}`}>%{Math.round(col * 100)}</td>
                  <td className="r">{tl(g.earning)}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
