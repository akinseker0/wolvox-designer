import Link from "next/link";
import { einvStatusTr } from "@/lib/einvoice/statusText";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, Stub, SubTabs } from "@/components/ui";
import { Submit } from "@/components/client";
import { isoDate, money } from "@/lib/format";
import { totalsOf } from "@/lib/invoice";
import { addDays } from "@/lib/finance";
import { fmtDate } from "@/lib/rental";
import { einvState, PROVIDER_LABEL, PROVIDER_FROM } from "@/lib/einvoice/manager";
import { fetchIncoming, answerIncoming } from "@/app/actions/efatura";
import { incomingToPurchase } from "@/app/actions/purchases";
import { FaturaNav } from "../nav";
import { KeepForm } from "@/components/keep-form";

export default async function Gelen({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requirePerm("invoice.view", "invoice.issue");
  const sp = await searchParams;
  const bas = sp.bas ?? isoDate(addDays(new Date(), -90)), bit = sp.bit ?? isoDate(new Date());
  const term = (sp.q ?? "").trim();
  const [rows, tc] = await Promise.all([
    db.invoice.findMany({
      where: { direction: "GELEN", docType: null, OR: [{ issuedAt: { gte: new Date(`${bas}T00:00:00+03:00`), lt: addDays(new Date(`${bit}T00:00:00+03:00`), 1) } }, { issuedAt: null, createdAt: { gte: new Date(`${bas}T00:00:00+03:00`), lt: addDays(new Date(`${bit}T00:00:00+03:00`), 1) } }], ...(term ? { AND: [{ OR: [{ buyerName: { contains: term } }, { invoiceNo: { contains: term } }, { buyerTaxNo: { contains: term } }] }] } : {}) },
      orderBy: [{ issuedAt: "desc" }, { createdAt: "desc" }],
    }),
    einvState(),
  ]);
  const issue = can(me, "invoice.issue"), buy = can(me, "purchase.manage");
  // alışa aktarılmış olanlar: aynı fatura no ve aynı VKN'li carinin iptal edilmemiş alış belgesi
  const nos = rows.map((r) => r.invoiceNo).filter((x): x is string => !!x);
  const done = nos.length ? await db.invoice.findMany({ where: { docType: { not: null }, supplierInvoiceNo: { in: nos }, status: { not: "CANCELLED" } }, select: { id: true, docNo: true, supplierInvoiceNo: true, customer: { select: { taxNumber: true } } } }) : [];
  const purchaseOf = (r: (typeof rows)[number]) => done.find((p) => p.supplierInvoiceNo === r.invoiceNo && (!r.buyerTaxNo || p.customer?.taxNumber === r.buyerTaxNo));
  const waiting = (r: (typeof rows)[number]) => r.scenario === "TICARI" && !r.responseStatus && (!r.issuedAt || Date.now() - r.issuedAt.getTime() <= 8 * 864e5);
  const filt = sp.f === "yanit" ? "yanit" : sp.f === "aktarilmayan" ? "aktarilmayan" : "";
  const shown = rows.filter((r) => (filt === "yanit" ? waiting(r) : filt === "aktarilmayan" ? !purchaseOf(r) && r.responseStatus !== "RED" : true));
  const link = (f: string) => `/fatura/gelen?${new URLSearchParams(Object.entries({ bas, bit, q: sp.q ?? "", f }).filter(([, v]) => v) as [string, string][])}`;
  const live = tc.mode === "AKTIF";
  return (
    <>
      <PageHead title="e-Fatura ile gelen alış faturaları" sub={`Firmanıza ${live ? PROVIDER_LABEL[tc.provider] : "entegratör"} üzerinden gelen e-Faturalar.`}>
        {live && can(me, "invoice.issue", "purchase.manage") ? (
          <KeepForm action={fetchIncoming} className="inline"><input type="hidden" name="bas" value={bas} /><input type="hidden" name="bit" value={bit} /><Submit>{PROVIDER_FROM[tc.provider]} yenile</Submit></KeepForm>
        ) : null}
        <Link className="btn" href="/fatura/satislar">Satış faturaları</Link>
      </PageHead>
      <FaturaNav active="/fatura/gelen" />
      <Card>
        <form className="inline" action="/fatura/gelen">
          <label className="small">Başlangıç <input type="date" name="bas" defaultValue={bas} /></label>
          <label className="small">Bitiş <input type="date" name="bit" defaultValue={bit} /></label>
          <input name="q" defaultValue={sp.q} placeholder="Gönderici, VKN, fatura no" />
          <button>Filtrele</button>
        </form>
        <p className="small muted">Ticari faturalar 8 gün içinde kabul ya da ret edilebilir; süre dolunca kabul sayılır. Gelen fatura cariye ve stoğa kendiliğinden işlenmez; "Alışa aktar" alış taslağı açar, kontrol edip işlersiniz.</p>
        <SubTabs items={[[link(""), `Tümü (${rows.length})`], [link("yanit"), `Yanıt bekleyen (${rows.filter(waiting).length})`], [link("aktarilmayan"), "Alışa aktarılmayan"]]} active={link(filt)} />
        {!shown.length ? <Empty>{rows.length ? "Bu süzgece uyan fatura yok." : "Henüz fatura yok."}</Empty> : (
          <Table head={["Fatura no", "Gönderici", "Düzenleme", "Senaryo / tip", "Durum", "Ödenecek", "Belge", "Yanıt", "Alış"]}>
            {shown.map((r) => {
              const pur = purchaseOf(r);
              const open = issue && r.scenario === "TICARI" && !r.responseStatus && (!r.issuedAt || Date.now() - r.issuedAt.getTime() <= 8 * 864e5) && !!r.einvProvider;
              return (
                <tr key={r.id}>
                  <td>{r.invoiceNo ?? "—"}</td>
                  <td>{r.buyerName}{r.buyerTaxNo ? <div className="small muted">{r.buyerTaxNo}</div> : null}</td>
                  <td>{fmtDate(r.issuedAt ?? r.createdAt)}</td>
                  <td>{r.scenario === "TICARI" ? "Ticari" : r.scenario === "TEMEL" ? "Temel" : "—"} · {r.type === "IADE" ? "İade" : "Satış"}</td>
                  <td className="small">{r.einvGibStatus ? einvStatusTr(r.einvGibStatus) : "—"}</td>
                  <td className="r">{money(totalsOf(r.totals).payable, r.currency)}</td>
                  <td>{r.einvProvider && r.uuid ? <><a className="btn sm" href={`/fatura-pdf/${r.id}/entegrator?tur=pdf`}>PDF</a> <a className="btn sm" href={`/fatura-pdf/${r.id}/entegrator?tur=xml`}>XML</a></> : "—"}</td>
                  <td>
                    {r.responseStatus ? <>{r.responseStatus === "KABUL" ? "Kabul" : "Ret"}{r.responseNote ? <div className="small muted">{r.responseNote}</div> : null}</> : open ? (
                      <div className="inline">
                        <KeepForm action={answerIncoming}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="answer" value="KABUL" /><Submit className="sm" confirm="Fatura kabul edilsin mi? Bu yanıt gönderene gider ve geri alınamaz.">Kabul</Submit></KeepForm>
                        <KeepForm action={answerIncoming} className="inline"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="answer" value="RED" /><input name="reason" placeholder="Ret açıklaması" required style={{ width: 140 }} /><Submit className="sm danger" confirm="Fatura reddedilsin mi? Bu yanıt gönderene gider ve geri alınamaz.">Ret</Submit></KeepForm>
                      </div>
                    ) : "—"}
                  </td>
                  <td>{pur ? <Link href={`/fatura/alis/${pur.id}`}>{pur.docNo ?? "Taslak"}</Link> : buy && r.responseStatus !== "RED" ? <KeepForm action={incomingToPurchase}><input type="hidden" name="id" value={r.id} /><Submit className="sm">Alışa aktar</Submit></KeepForm> : "—"}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
      {!live ? <Stub>e-Fatura ile gelenler, e-Fatura / e-Arşiv ayarında &quot;Entegratöre gönder&quot; seçiliyken entegratörden tarih aralığıyla çekilir.</Stub> : null}
    </>
  );
}
