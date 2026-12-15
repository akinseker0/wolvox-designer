import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, SubTabs, Stat } from "@/components/ui";
import { tl, n, money, isoDate, parseDate } from "@/lib/format";
import { fmtDate } from "@/lib/rental";
import { INVOICE_BADGE, totalsOf } from "@/lib/invoice";
import { PURCHASE_TYPES, PURCHASE_STATUS, isPurchaseType } from "@/lib/purchase";
import { FaturaNav } from "../nav";

/** Alış / alış iade / masraf faturaları (Wolvox: Fatura > Alış faturaları listesi). */
export default async function AlisListe({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("purchase.manage");
  const sp = await searchParams;
  const tur = isPurchaseType(sp.tur) ? sp.tur : null;
  const durum = sp.durum && PURCHASE_STATUS[sp.durum] ? sp.durum : null;
  const term = (sp.q ?? "").trim();
  const from = parseDate(sp.bas ?? ""), toRaw = parseDate(sp.bit ?? "");
  const where: Prisma.InvoiceWhereInput = {
    docType: tur ?? { not: null },
    ...(durum ? { status: durum as never } : {}),
    ...(from || toRaw ? { issuedAt: { ...(from ? { gte: from } : {}), ...(toRaw ? { lt: new Date(+toRaw + 86400_000) } : {}) } } : {}),
    ...(term ? { OR: [{ buyerName: { contains: term, mode: "insensitive" } }, { docNo: { contains: term, mode: "insensitive" } }, { supplierInvoiceNo: { contains: term, mode: "insensitive" } }, { note: { contains: term, mode: "insensitive" } }] } : {}),
  };
  const rows = await db.invoice.findMany({ where, orderBy: [{ issuedAt: "desc" }, { createdAt: "desc" }], take: 500 });
  const sum = (t: string) => rows.filter((r) => r.status === "SENT" && r.docType === t).reduce((a, r) => a + totalsOf(r.totals).total * (r.currency === "TRY" ? 1 : n(r.fxRate)), 0);
  const keep = (k: string, v: string | null) => { const q = new URLSearchParams(Object.entries({ ...sp, [k]: v ?? "" }).filter(([, x]) => x) as [string, string][]); const s = q.toString(); return `/fatura/alis${s ? `?${s}` : ""}`; };
  const tabs: [string, string][] = [[keep("tur", null), "Tümü"], ...Object.entries(PURCHASE_TYPES).map(([k, v]) => [keep("tur", k), v] as [string, string])];
  return (
    <>
      <PageHead title="Alış ve masraf faturaları" sub="Tedarikçiden gelen alış, alış iade ve masraf faturaları. İşlenen belge stoğa ve carinin hesabına yazılır.">
        <Link className="btn primary" href={`/fatura/alis/yeni${tur ? `?tur=${tur}` : ""}`}>Yeni alış belgesi</Link>
      </PageHead>
      <FaturaNav active="/fatura/alis" />
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="blue" label="Alış (listede, işlenen)" value={tl(sum("ALIS"))} />
        <Stat color="green" label="Alış iade (listede, işlenen)" value={tl(sum("ALIS_IADE"))} />
        <Stat color="orange" label="Masraf (listede, işlenen)" value={tl(sum("MASRAF"))} />
      </div>
      <Card>
        <div className="row-between">
          <SubTabs items={tabs} active={keep("tur", tur)} />
          <form className="inline" action="/fatura/alis">
            {tur ? <input type="hidden" name="tur" value={tur} /> : null}
            <select name="durum" defaultValue={durum ?? ""}><option value="">Her durum</option>{Object.entries(PURCHASE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            <label className="small">Başlangıç <input type="date" name="bas" defaultValue={sp.bas ?? ""} /></label>
            <label className="small">Bitiş <input type="date" name="bit" defaultValue={sp.bit ?? ""} /></label>
            <input name="q" defaultValue={term} placeholder="Cari, belge no, fatura no" />
            <button>Listele</button>
          </form>
        </div>
        {!rows.length ? <Empty>Henüz alış belgesi yok.</Empty> : (
          <Table head={["Tarih", "Belge no", "Tür", "Cari", "Fatura no", "Vade", "Tutar", "Durum"]}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{fmtDate(r.issuedAt ?? r.createdAt)}</td>
                <td><Link href={`/fatura/alis/${r.id}`}>{r.docNo ?? "taslak"}</Link></td>
                <td>{PURCHASE_TYPES[r.docType as keyof typeof PURCHASE_TYPES] ?? r.docType}</td>
                <td>{r.customerId ? <Link href={`/musteriler/${r.customerId}/cari`}>{r.buyerName}</Link> : r.buyerName}</td>
                <td>{r.supplierInvoiceNo ?? "—"}</td>
                <td>{r.dueDate ? isoDate(r.dueDate).split("-").reverse().join(".") : "—"}</td>
                <td className="r">{money(totalsOf(r.totals).total, r.currency)}</td>
                <td><span className={`badge ${INVOICE_BADGE[r.status]}`}>{PURCHASE_STATUS[r.status] ?? r.status}</span></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
