import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, dt } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { cariText } from "@/lib/cari-core";
import { PageHead, Card, SubTabs, Table, Empty, Badge } from "@/components/ui";
import { CariTabs } from "../tabs";
import { REC_STATUS } from "@/lib/cari-aging";


/** Mutabakatlar (Wolvox: Online mutabakat): hazırlanan mektuplar ve gelen yanıtlar. */
export default async function Mutabakatlar({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  const u = await requirePerm("cari.view");
  const sp = await searchParams;
  const durum = sp.durum && sp.durum in REC_STATUS ? sp.durum : null;
  const rows = await db.cariReconciliation.findMany({ where: durum ? { status: durum } : {}, orderBy: { createdAt: "desc" }, take: 500, include: { customer: { select: { name: true } } } });
  return (
    <>
      <PageHead title="Cari mutabakatlar" sub="Mektubu carinin ekstre sayfasından hazırlayın; bağlantıyı WhatsApp ya da e-postayla gönderin, yanıt buraya düşer." />
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/cari" />
      <CariTabs active="/finans/cari/mutabakat" />
      <Card title="Mutabakatlar" right={
        <form className="inline" method="get">
          <select name="durum" defaultValue={durum ?? ""}><option value="">Hepsi</option>{Object.entries(REC_STATUS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>
          <button className="btn sm" type="submit">Süz</button>
        </form>
      }>
        {rows.length === 0 ? <Empty>Henüz mutabakat yok.</Empty> : (
          <Table head={["Cari", "Tarih itibarıyla", "Bakiye", "Durum", "Gönderim", "Yanıt", ""]}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/musteriler/${r.customerId}/cari#mutabakat`}>{r.customer.name}</Link></td>
                <td>{d(r.asOf)}</td>
                <td className="r">{cariText(Number(r.balance))}</td>
                <td><Badge kind={REC_STATUS[r.status]?.[1] ?? ""}>{REC_STATUS[r.status]?.[0] ?? r.status}</Badge></td>
                <td>{r.sentAt ? `${dt(r.sentAt)} · ${r.channel === "WHATSAPP" ? "WhatsApp" : r.channel === "EPOSTA" ? "E-posta" : "Elden"}` : "—"}</td>
                <td>{r.answeredAt ? <>{dt(r.answeredAt)}{r.answerName ? ` · ${r.answerName}` : ""}{r.answerNote ? <div className="small muted">{r.answerNote}</div> : null}</> : "—"}</td>
                <td><a className="btn sm" href={`/mutabakat-pdf/${r.id}`} target="_blank" rel="noreferrer">Mektup</a></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
