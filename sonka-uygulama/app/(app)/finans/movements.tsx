import Link from "next/link";
import { tl, dt } from "@/lib/format";
import { CASH_KIND } from "@/lib/finance";
import { PAY_METHOD, Table, Empty } from "@/components/ui";

type Mv = { id: string; createdAt: Date; kind: string; amount: unknown; method: string; note: string | null; refType: string | null; refId: string | null; user?: { name: string } | null };

const refHref = (m: Mv) => (m.refType === "WorkOrder" && m.refId ? `/is-emirleri/${m.refId}` : m.refType === "Cheque" && m.refId ? `/finans/cek-senet/${m.refId}` : m.refType === "Cashbox" && m.refId ? `/finans/kasalar/${m.refId}` : null);

/** Kasa / banka hareket tablosu: Tarih, Tür, Tutar, Ödeme, Açıklama */
export function MovementTable({ rows, sort, base }: { rows: Mv[]; sort: string; base: string }) {
  const sorted = [...rows].sort((a, b) => {
    const [k, dir] = sort.split("_");
    const s = dir === "asc" ? 1 : -1;
    if (k === "tutar") return (Number(a.amount) - Number(b.amount)) * s;
    if (k === "tur") return (CASH_KIND[a.kind] ?? a.kind).localeCompare(CASH_KIND[b.kind] ?? b.kind, "tr") * s;
    if (k === "odeme") return a.method.localeCompare(b.method) * s;
    return (a.createdAt.getTime() - b.createdAt.getTime()) * s;
  });
  const th = (key: string, label: string) => {
    const cur = sort.startsWith(key + "_");
    const next = cur && sort.endsWith("_desc") ? `${key}_asc` : `${key}_desc`;
    return <Link href={`${base}${base.includes("?") ? "&" : "?"}sira=${next}`}>{label}{cur ? (sort.endsWith("_desc") ? " ↓" : " ↑") : ""}</Link>;
  };
  if (!rows.length) return <Empty>Bu dönemde hareket yok.</Empty>;
  return (
    <Table head={[th("tarih", "Tarih"), th("tur", "Tür"), <span key="t" className="r">{th("tutar", "Tutar")}</span>, th("odeme", "Ödeme"), "Açıklama"]}>
      {sorted.map((m) => {
        const a = Number(m.amount);
        const href = refHref(m);
        return (
          <tr key={m.id}>
            <td>{dt(m.createdAt)}</td>
            <td>{CASH_KIND[m.kind] ?? m.kind}</td>
            <td className={`r ${a < 0 ? "neg" : "pos"}`}>{a > 0 ? "+" : ""}{tl(a)}</td>
            <td>{PAY_METHOD[m.method] ?? m.method}</td>
            <td>{href ? <Link href={href}>{m.note ?? "—"}</Link> : m.note ?? "—"}{m.user ? <span className="small muted"> · {m.user.name}</span> : null}</td>
          </tr>
        );
      })}
    </Table>
  );
}
