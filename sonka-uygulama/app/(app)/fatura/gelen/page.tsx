import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty, Stub } from "@/components/ui";
import { isoDate, tl } from "@/lib/format";
import { addDays } from "@/lib/finance";
import { fmtDate } from "@/lib/rental";
import { FaturaNav } from "../nav";

export default async function Gelen({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("invoice.view", "invoice.issue");
  const sp = await searchParams;
  const bas = sp.bas ?? isoDate(addDays(new Date(), -90)), bit = sp.bit ?? isoDate(new Date());
  const term = (sp.q ?? "").trim();
  const rows = await db.invoice.findMany({
    where: { direction: "GELEN", docType: null, createdAt: { gte: new Date(`${bas}T00:00:00+03:00`), lt: addDays(new Date(`${bit}T00:00:00+03:00`), 1) }, ...(term ? { OR: [{ buyerName: { contains: term, mode: "insensitive" } }, { invoiceNo: { contains: term } }, { buyerTaxNo: { contains: term } }] } : {}) },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <PageHead title="Gelen e-Faturalar" sub="Firmanıza Turkcell üzerinden gelen e-Faturalar.">
        <Link className="btn" href={`/fatura/gelen?bas=${bas}&bit=${bit}&yenile=1`}>Turkcell&apos;den yenile</Link><Link className="btn" href="/fatura/giden">Kesilen faturalar</Link>
      </PageHead>
      <FaturaNav active="/fatura/gelen" />
      {sp.yenile ? <div className="flash err">Turkcell&apos;e bağlanılamadı: bu kopyada gelen fatura çekme bağlı değil.</div> : null}
      <Card>
        <form className="inline" action="/fatura/gelen">
          <label className="small">Başlangıç <input type="date" name="bas" defaultValue={bas} /></label>
          <label className="small">Bitiş <input type="date" name="bit" defaultValue={bit} /></label>
          <input name="q" defaultValue={sp.q} placeholder="Gönderici, VKN, fatura no" />
          <button>Listele</button>
        </form>
        <p className="small muted">Ticari faturalar 8 gün içinde kabul ya da ret edilebilir; süre dolunca kabul sayılır.</p>
        {!rows.length ? <Empty>Henüz fatura yok.</Empty> : (
          <Table head={["Fatura no", "Gönderici", "Geliş", "Düzenleme", "Senaryo / tip", "Durum", "Ödenecek", "Yanıt"]}>
            {rows.map((r) => <tr key={r.id}><td>{r.invoiceNo}</td><td>{r.buyerName}</td><td>{fmtDate(r.createdAt)}</td><td>{fmtDate(r.issuedAt)}</td><td>{r.type}</td><td>{r.status}</td><td className="r">{tl((r.totals as { total?: number })?.total ?? 0)}</td><td>{r.responseStatus ?? "—"}</td></tr>)}
          </Table>
        )}
      </Card>
      <Stub>Gelen faturalar Turkcell&apos;den tarih aralığıyla çekilir; kopyada bu bağlantı yok, liste boş kalır. Kabul / ret düğmeleri de bu yüzden yok.</Stub>
    </>
  );
}
