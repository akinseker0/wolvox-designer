import Link from "next/link";
import { dt, money } from "@/lib/format";
import { CASH_KIND } from "@/lib/finance";
import { CATEGORY_LABEL } from "@/lib/bank-labels";
import { PAY_METHOD, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { reverseFis, reverseTransfer } from "@/app/actions/bank";
import { KeepForm } from "@/components/keep-form";

type Mv = { id: string; createdAt: Date; kind: string; amount: unknown; method: string; note: string | null; refType: string | null; refId: string | null; user?: { name: string } | null; docNo?: string | null; category?: string | null };

const refHref = (m: Mv) => (m.refType === "WorkOrder" && m.refId ? `/is-emirleri/${m.refId}` : m.refType === "Cheque" && m.refId ? `/finans/cek-senet/${m.refId}` : m.refType === "Cashbox" && m.refId ? `/finans/kasalar/${m.refId}` : m.refType === "BankLoan" && m.refId ? `/finans/krediler/${m.refId}` : null);
const isTransfer = (m: Mv) => m.kind === "TRANSFER" || m.kind === "DOVIZ";
const isFis = (m: Mv) => (m.kind === "BANKA_FIS" || m.kind === "KASA_FIS") && (m.refType === null || m.refType === "AccountMovement");

/** Kasa / banka hareket tablosu: Tarih, Tür, Tutar, Ödeme, Açıklama */
const isReversed = (m: Mv, r?: Set<string>) => !!r && (r.has(m.id) || (m.refType === "AccountMovement" && !!m.refId && r.has(m.refId)));

export function MovementTable({ rows, sort, base, currency, reversed, back }: { rows: Mv[]; sort: string; base: string; currency?: string; reversed?: Set<string>; back?: string }) {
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
    <Table head={[th("tarih", "Tarih"), th("tur", "Tür"), <span key="t" className="r">{th("tutar", "Tutar")}</span>, th("odeme", "Ödeme"), "Belge no", "Açıklama", ""]}>
      {sorted.map((m) => {
        const a = Number(m.amount);
        const href = refHref(m);
        return (
          <tr key={m.id}>
            <td>{dt(m.createdAt)}</td>
            <td>{CASH_KIND[m.kind] ?? m.kind}{m.category && CATEGORY_LABEL[m.category] ? <div className="small muted">{CATEGORY_LABEL[m.category]}</div> : null}</td>
            <td className={`r ${a < 0 ? "neg" : "pos"}`}>{a > 0 ? "+" : ""}{money(a, currency)}</td>
            <td>{PAY_METHOD[m.method] ?? m.method}</td>
            <td>{m.docNo ?? "—"}</td>
            <td>{href ? <Link href={href}>{m.note ?? "—"}</Link> : m.note ?? "—"}{m.user ? <span className="small muted"> · {m.user.name}</span> : null}</td>
            <td><div className="actions">
              {isFis(m) || m.kind === "TAHSILAT" || m.kind === "CARI_ODEME" ? <a className="btn sm" href={`/makbuz-pdf/${m.id}?kasa=1`} target="_blank" rel="noreferrer">Makbuz</a> : null}
              {back && isFis(m) && !isReversed(m, reversed) ? <KeepForm action={reverseFis}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="back" value={back} /><Submit className="sm danger" confirm="Fiş geri alınsın mı? Ters hareket yazılır, cari satırı silinir.">Geri al</Submit></KeepForm> : null}
              {back && isTransfer(m) && !isReversed(m, reversed) ? <KeepForm action={reverseTransfer}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="back" value={back} /><Submit className="sm danger" confirm={m.kind === "DOVIZ" ? "Döviz işlemi geri alınsın mı? İki hesaba da ters hareket yazılır; iki para birimi de taşındığı tutarla geri döner." : "Aktarım geri alınsın mı? İki tarafa da ters hareket yazılır; iki bakiye de eski haline döner."}>Geri al</Submit></KeepForm> : null}
              {isReversed(m, reversed) ? <span className="small muted">Geri alındı</span> : null}
            </div></td>
          </tr>
        );
      })}
    </Table>
  );
}
