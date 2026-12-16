import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { dayStart, isoDate } from "@/lib/format";
import { filterWhere, visibleWhere, type WoFilter } from "@/lib/wo";
import { PageHead, Card, WO_STATUS } from "@/components/ui";

const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
const COLOR: Record<string, string> = { CENTER: "#6b7280", ASSIGNED: "#2563eb", POSTPONED: "#ca8a04", DONE: "#16a34a", COMPLETED: "#065f46", CANCELLED: "#9ca3af" };

/** [MÜŞTERİ 10b.7] Servis takvimi: işlerin ay görünümü. Gün = randevu varsa randevu, yoksa planlanan tarih. */
export default async function ServisTakvimi({ searchParams }: { searchParams: Promise<WoFilter & { ay?: string; iptal?: string }> }) {
  const u = await requirePerm("workorders.viewAll", "workorders.own");
  const sp = await searchParams;
  const { ay: ayRaw, iptal, ...f } = sp;
  const now = isoDate(new Date());
  const ay = /^\d{4}-\d{2}$/.test(ayRaw ?? "") ? ayRaw! : now.slice(0, 7);
  const [y, m] = ay.split("-").map(Number);
  const first = dayStart(`${ay}-01`);
  const nextAy = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
  const prevAy = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  const end = dayStart(`${nextAy}-01`);
  const rows = await db.workOrder.findMany({
    where: {
      AND: [
        visibleWhere(u),
        filterWhere({ ...f, tarih: undefined, bas: undefined, bit: undefined }),
        iptal ? {} : { status: { not: "CANCELLED" } },
        { OR: [{ appointmentAt: { gte: first, lt: end } }, { appointmentAt: null, scheduledAt: { gte: first, lt: end } }] },
      ],
    },
    select: { id: true, orderNo: true, status: true, appointmentAt: true, appointmentEnd: true, scheduledAt: true, customer: { select: { name: true } }, service: { select: { name: true } }, technician: { select: { name: true } } },
    orderBy: [{ appointmentAt: "asc" }, { scheduledAt: "asc" }, { orderNo: "asc" }],
    take: 3000,
  });
  type Row = (typeof rows)[number];
  const byDay = new Map<string, Row[]>();
  for (const w of rows) {
    const k = isoDate((w.appointmentAt ?? w.scheduledAt)!);
    byDay.set(k, [...(byDay.get(k) ?? []), w]);
  }
  const hm = (t: Date | null) => (t ? t.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }) : "");
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => `${ay}-${String(i + 1).padStart(2, "0")}`)];
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const keep = new URLSearchParams(Object.entries(f).filter(([, v]) => typeof v === "string" && v) as [string, string][]);
  if (iptal) keep.set("iptal", "1");
  const nav = (a: string) => { const p = new URLSearchParams(keep); p.set("ay", a); return `/is-emirleri/takvim?${p}`; };
  const cellStyle = { border: "1px solid var(--line, #e3e7ee)", borderRadius: 6, padding: 6, minHeight: 90, verticalAlign: "top" as const };
  return (
    <>
      <PageHead title="Servis takvimi" sub={`${MONTHS[m - 1]} ${y}: ${rows.length} iş. Gün, randevu varsa randevu saatine, yoksa planlanan tarihe göre.`}>
        <Link className="btn" href={nav(prevAy)}>‹ {MONTHS[(m + 10) % 12]}</Link>
        <Link className="btn" href={nav(now.slice(0, 7))}>Bu ay</Link>
        <Link className="btn" href={nav(nextAy)}>{MONTHS[m % 12]} ›</Link>
        <Link className="btn" href="/is-emirleri/tum">Liste</Link>
      </PageHead>
      <Card>
        <div className="small" style={{ marginBottom: 8 }}>
          {Object.entries(COLOR).filter(([k]) => k !== "CANCELLED" || iptal).map(([k, c]) => <span key={k} style={{ marginRight: 12 }}><span style={{ color: c }}>●</span> {WO_STATUS[k]}</span>)}
          <Link className="small" href={(() => { const p = new URLSearchParams(keep); p.set("ay", ay); if (iptal) p.delete("iptal"); else p.set("iptal", "1"); return `/is-emirleri/takvim?${p}`; })()}>{iptal ? "İptalleri gizle" : "İptalleri de göster"}</Link>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 4, tableLayout: "fixed", minWidth: 700 }}>
            <thead><tr>{DAYS.map((x) => <th key={x} className="small muted" style={{ textAlign: "left" }}>{x}</th>)}</tr></thead>
            <tbody>
              {weeks.map((w, i) => (
                <tr key={i}>
                  {w.map((day, j) => {
                    if (!day) return <td key={j} />;
                    const list0 = byDay.get(day) ?? [];
                    return (
                      <td key={j} style={{ ...cellStyle, ...(day === now ? { outline: "2px solid var(--accent, #3b82f6)" } : {}) }}>
                        <div className="small"><b>{Number(day.slice(8))}</b>{list0.length ? <span className="muted"> · {list0.length} iş</span> : null}</div>
                        <div style={{ maxHeight: 180, overflowY: "auto" }}>{list0.map((x) => (
                          <Link key={x.id} href={`/is-emirleri/${x.id}`} className="small" style={{ display: "block", textDecoration: "none", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={`#${x.orderNo} · ${x.customer.name} · ${x.service.name} · ${x.technician?.name ?? "Merkez"} · ${WO_STATUS[x.status]}`}>
                            <span style={{ color: COLOR[x.status] }}>●</span> {x.appointmentAt ? `${hm(x.appointmentAt)}${x.appointmentEnd ? "–" + hm(x.appointmentEnd) : ""} ` : ""}{x.customer.name}
                          </Link>
                        ))}</div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted">Bir işe tıklayınca iş emri açılır. Liste sayfasındaki süzgeçler (atanan, hizmet, ilçe…) adres satırında verilirse takvime de uygulanır.</p>
      </Card>
    </>
  );
}
