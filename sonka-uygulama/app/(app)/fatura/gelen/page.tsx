import Link from "next/link";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, Stub } from "@/components/ui";
import { Submit } from "@/components/client";
import { isoDate, tl } from "@/lib/format";
import { addDays } from "@/lib/finance";
import { fmtDate } from "@/lib/rental";
import { einvState, PROVIDER_LABEL, PROVIDER_FROM } from "@/lib/einvoice/manager";
import { fetchIncoming, answerIncoming } from "@/app/actions/efatura";
import { FaturaNav } from "../nav";

export default async function Gelen({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await requirePerm("invoice.view", "invoice.issue");
  const sp = await searchParams;
  const bas = sp.bas ?? isoDate(addDays(new Date(), -90)), bit = sp.bit ?? isoDate(new Date());
  const term = (sp.q ?? "").trim();
  const [rows, tc] = await Promise.all([
    db.invoice.findMany({
      where: { direction: "GELEN", docType: null, OR: [{ issuedAt: { gte: new Date(`${bas}T00:00:00+03:00`), lt: addDays(new Date(`${bit}T00:00:00+03:00`), 1) } }, { issuedAt: null, createdAt: { gte: new Date(`${bas}T00:00:00+03:00`), lt: addDays(new Date(`${bit}T00:00:00+03:00`), 1) } }], ...(term ? { AND: [{ OR: [{ buyerName: { contains: term, mode: "insensitive" } }, { invoiceNo: { contains: term } }, { buyerTaxNo: { contains: term } }] }] } : {}) },
      orderBy: [{ issuedAt: "desc" }, { createdAt: "desc" }],
    }),
    einvState(),
  ]);
  const issue = can(me, "invoice.issue");
  const live = tc.mode === "AKTIF";
  return (
    <>
      <PageHead title="Gelen e-Faturalar" sub={`Firmanıza ${live ? PROVIDER_LABEL[tc.provider] : "entegratör"} üzerinden gelen e-Faturalar.`}>
        {live ? (
          <form action={fetchIncoming} className="inline"><input type="hidden" name="bas" value={bas} /><input type="hidden" name="bit" value={bit} /><Submit>{PROVIDER_FROM[tc.provider]} yenile</Submit></form>
        ) : null}
        <Link className="btn" href="/fatura/giden">Kesilen faturalar</Link>
      </PageHead>
      <FaturaNav active="/fatura/gelen" />
      <Card>
        <form className="inline" action="/fatura/gelen">
          <label className="small">Başlangıç <input type="date" name="bas" defaultValue={bas} /></label>
          <label className="small">Bitiş <input type="date" name="bit" defaultValue={bit} /></label>
          <input name="q" defaultValue={sp.q} placeholder="Gönderici, VKN, fatura no" />
          <button>Listele</button>
        </form>
        <p className="small muted">Ticari faturalar 8 gün içinde kabul ya da ret edilebilir; süre dolunca kabul sayılır. Gelen fatura cariye ve stoğa kendiliğinden işlenmez; alış faturası olarak ayrıca girilir.</p>
        {!rows.length ? <Empty>Henüz fatura yok.</Empty> : (
          <Table head={["Fatura no", "Gönderici", "Düzenleme", "Senaryo / tip", "Durum", "Ödenecek", "Belge", "Yanıt"]}>
            {rows.map((r) => {
              const open = issue && r.scenario === "TICARI" && !r.responseStatus && (!r.issuedAt || Date.now() - r.issuedAt.getTime() <= 8 * 864e5) && !!r.einvProvider;
              return (
                <tr key={r.id}>
                  <td>{r.invoiceNo ?? "—"}</td>
                  <td>{r.buyerName}{r.buyerTaxNo ? <div className="small muted">{r.buyerTaxNo}</div> : null}</td>
                  <td>{fmtDate(r.issuedAt ?? r.createdAt)}</td>
                  <td>{r.scenario === "TICARI" ? "Ticari" : r.scenario === "TEMEL" ? "Temel" : "—"} · {r.type === "IADE" ? "İade" : "Satış"}</td>
                  <td className="small">{r.einvGibStatus ?? "—"}</td>
                  <td className="r">{tl((r.totals as { total?: number })?.total ?? 0)}</td>
                  <td>{r.einvProvider && r.uuid ? <><a className="btn sm" href={`/fatura-pdf/${r.id}/entegrator?tur=pdf`}>PDF</a> <a className="btn sm" href={`/fatura-pdf/${r.id}/entegrator?tur=xml`}>XML</a></> : "—"}</td>
                  <td>
                    {r.responseStatus ? <>{r.responseStatus === "KABUL" ? "Kabul" : "Ret"}{r.responseNote ? <div className="small muted">{r.responseNote}</div> : null}</> : open ? (
                      <div className="inline">
                        <form action={answerIncoming}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="answer" value="KABUL" /><Submit className="sm" confirm="Fatura kabul edilsin mi? Bu yanıt gönderene gider ve geri alınamaz.">Kabul</Submit></form>
                        <form action={answerIncoming} className="inline"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="answer" value="RED" /><input name="reason" placeholder="Ret açıklaması" required style={{ width: 140 }} /><Submit className="sm danger" confirm="Fatura reddedilsin mi? Bu yanıt gönderene gider ve geri alınamaz.">Ret</Submit></form>
                      </div>
                    ) : "—"}
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
      {!live ? <Stub>Gelen faturalar, e-Fatura / e-Arşiv ayarında &quot;Entegratöre gönder&quot; seçiliyken entegratörden tarih aralığıyla çekilir.</Stub> : null}
    </>
  );
}
