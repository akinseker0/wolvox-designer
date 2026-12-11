import Link from "next/link";
import { FileDown } from "lucide-react";
import type { Prisma, QuoteStatus } from "@prisma/client";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { tl } from "@/lib/format";
import { QUOTE_STATUS, QUOTE_BADGE } from "@/lib/quoteCalc";
import { quoteInclude, quoteParty, totals } from "@/lib/quoteData";

export default async function Teklifler({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePerm("quotes.manage");
  const sp = await searchParams;
  const term = sp.q?.trim() ?? "";
  const durum = sp.durum && sp.durum in QUOTE_STATUS ? (sp.durum as QuoteStatus) : undefined;
  const digits = term.replace(/\D/g, "").replace(/^0/, "");
  const where: Prisma.QuoteWhereInput = {
    ...(durum ? { status: durum } : {}),
    ...(term ? { OR: [
      ...(/^\d+$/.test(term) ? [{ quoteNo: Number(term) }] : []),
      { subject: { contains: term, mode: "insensitive" } },
      { customer: { name: { contains: term, mode: "insensitive" } } },
      { manualCustomer: { path: ["name"], string_contains: term } },
      ...(digits.length >= 3 ? [{ customer: { phone: { contains: digits } } }, { manualCustomer: { path: ["phone"], string_contains: digits } }] : []),
    ] } : {}),
  };
  const qs = await db.quote.findMany({ where, include: quoteInclude, orderBy: { quoteNo: "desc" }, take: 200 });
  return (
    <>
      <PageHead title="Teklifler" sub="Logolu PDF fiyat teklifi hazırlayın, indirin veya müşteriye gönderin.">
        <Link className="btn primary" href="/teklifler/yeni">Yeni teklif</Link>
      </PageHead>
      <Card>
        <form className="inline filters">
          <input name="q" defaultValue={term} placeholder="Teklif no, müşteri, konu, telefon" style={{ minWidth: 260 }} />
          <select name="durum" defaultValue={durum ?? ""}><option value="">Tüm durumlar</option>{Object.entries(QUOTE_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <button>Süz</button>
          {term || durum ? <Link href="/teklifler" className="btn">Temizle</Link> : null}
        </form>
        {!qs.length ? <Empty>{term || durum ? "Aramaya uyan teklif yok." : "Henüz teklif yok."}</Empty> : (
          <Table head={["Teklif no", "Tarih", "Müşteri", "Konu", "Toplam", "Durum", ""]}>
            {qs.map((q) => {
              const p = quoteParty(q);
              return (
                <tr key={q.id}>
                  <td><Link href={`/teklifler/${q.id}`}>#{q.quoteNo}</Link></td>
                  <td>{q.createdAt.toLocaleDateString("tr-TR")}</td>
                  <td>{p.name}{p.phoneShow ? <div className="small muted">{p.phoneShow}</div> : null}</td>
                  <td>{q.subject ?? "—"}</td>
                  <td className="r">{tl(totals(q).total)}</td>
                  <td><span className={`badge ${QUOTE_BADGE[q.status]}`}>{QUOTE_STATUS[q.status]}</span></td>
                  <td className="c"><a href={`/teklif-pdf/${q.id}`} target="_blank" rel="noreferrer" title="PDF indir"><FileDown size={16} /></a></td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
