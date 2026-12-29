import Link from "next/link";
import { db } from "@/lib/db";
import { invoicePays } from "@/lib/invoicePay";
import { Card, Table, Empty, SubTabs } from "@/components/ui";
import { tl, n, money } from "@/lib/format";
import { INVOICE_STATUS, INVOICE_BADGE, INVOICE_TYPE, INVOICE_KIND, totalsOf } from "@/lib/invoice";
import { invoiceListQuery, qs, type InvListParams } from "@/lib/invoiceList";
import { fmtDate } from "@/lib/rental";

const OBJ: Record<string, string> = { ACIK: "İtiraz açık", KABUL: "İtiraz kabul", RED: "İtiraz red" };

/** Giden e-Fatura / e-Arşiv listesi (kind boşsa ikisi birlikte): arama, durum, tip, tarih aralığı, Excel. */
export async function InvoiceList({ path, kindSelect, ...p }: { path: string; kindSelect?: boolean } & InvListParams) {
  const rows = await invoiceListQuery(p);
  const pays = await invoicePays(db, rows); // [MÜŞTERİ 2026-12-28] kalan tutar (fatura kapama)
  // kindSelect: e-Fatura ve e-Arşiv birlikte listelenir, tür süzgeci formda seçilir (adreste kind)
  const keep = { q: p.q, bas: p.bas, bit: p.bit, tip: p.tip, ...(kindSelect ? { kind: p.kind } : {}) };
  const tabs: [string, string][] = [[`${path}?${qs({ ...keep })}`, "Tümü"], [`${path}?${qs({ ...keep, durum: "SENT" })}`, "Kesilen"], [`${path}?${qs({ ...keep, durum: "ERROR" })}`, "Hatalı"], [`${path}?${qs({ ...keep, durum: "CANCELLED" })}`, "İptal"]];
  const tip: [string, string][] = [["", "Her tip"], ["IADE", "İadeler"], ["ITIRAZ", "İtirazlı"], ["DOVIZ", "Dövizli"]];
  const sumTl = rows.filter((r) => r.status === "SENT").reduce((a, r) => a + totalsOf(r.totals).total * (r.currency === "TRY" ? 1 : n(r.fxRate)) * (r.type === "IADE" ? -1 : 1), 0);
  return (
    <Card>
      <div className="row-between">
        <SubTabs items={tabs} active={`${path}?${qs({ ...keep, durum: p.durum })}`} />
        <a className="btn sm" href={`/fatura/disa-aktar?${qs({ kind: p.kind, q: p.q, durum: p.durum, tip: p.tip, bas: p.bas, bit: p.bit })}`}>Excel&apos;e aktar</a>
      </div>
      <form className="inline" action={path} style={{ margin: "8px 0", flexWrap: "wrap" }}>
        {p.durum ? <input type="hidden" name="durum" value={p.durum} /> : null}
        <label className="small">Başlangıç <input type="date" name="bas" defaultValue={p.bas} /></label>
        <label className="small">Bitiş <input type="date" name="bit" defaultValue={p.bit} /></label>
        {kindSelect ? <select name="kind" defaultValue={p.kind ?? ""} aria-label="Fatura türü"><option value="">e-Fatura ve e-Arşiv</option><option value="EFATURA">Yalnız e-Fatura</option><option value="EARSIV">Yalnız e-Arşiv</option></select> : null}
        <select name="tip" defaultValue={p.tip ?? ""}>{tip.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <input name="q" defaultValue={p.q} placeholder="Alıcı, fatura no, vergi / TC no" /><button>Filtrele</button>
      </form>
      {!rows.length ? <Empty>Bu ölçütlerde fatura yok.</Empty> : (
        <>
          <p className="small muted">{rows.length} fatura · kesilenlerin TL toplamı (iadeler düşülmüş): <b>{tl(sumTl)}</b></p>
          <Table stack head={["Tarih", "Fatura no", "Belge no", "Alıcı", "Tür", "Tutar", "Kalan", "Durum"]}>
            {rows.map((r) => {
              const t = totalsOf(r.totals);
              return (
                <tr key={r.id}>
                  <td>{fmtDate(r.issuedAt ?? r.createdAt)}</td>
                  <td><Link href={`/fatura/${r.id}`}>{r.invoiceNo ?? "—"}</Link>{r.environment === "TEST" ? <span className="badge b-POSTPONED" style={{ marginLeft: 6 }}>TEST</span> : null}</td>
                  <td>{r.docNo ?? "—"}</td>
                  <td>{r.buyerName}</td>
                  <td>{INVOICE_TYPE[r.type]}{!p.kind && r.kind ? <span className="small muted"> · {INVOICE_KIND[r.kind]}</span> : null}</td>
                  <td className="r">{r.currency === "TRY" ? tl(t.total) : t.total.toLocaleString("tr-TR", { style: "currency", currency: r.currency })}</td>
                  <td className="r">{(() => { const x = pays.get(r.id); return !x ? <span className="muted">—</span> : x.rest > 0.009 ? money(x.rest, x.currency) : <span className="muted">Kapandı</span>; })()}</td>
                  <td><span className={`badge ${INVOICE_BADGE[r.status]}`}>{INVOICE_STATUS[r.status]}</span>{r.status === "SENT" && r.einvStatus === "HATA" ? <span className="badge b-POSTPONED" style={{ marginLeft: 6 }}>Gönderilemedi</span> : r.status === "SENT" && r.einvStatus === "BEKLIYOR" ? <span className="badge b-CENTER" style={{ marginLeft: 6 }}>Gönderilmedi</span> : r.einvProvider === "HARICI" ? <span className="badge b-CENTER" style={{ marginLeft: 6 }}>Başka yerde kesildi</span> : null}{r.objectionStatus ? <span className="badge b-POSTPONED" style={{ marginLeft: 6 }}>{OBJ[r.objectionStatus] ?? "İtiraz"}</span> : null}</td>
                </tr>
              );
            })}
          </Table>
        </>
      )}
    </Card>
  );
}
