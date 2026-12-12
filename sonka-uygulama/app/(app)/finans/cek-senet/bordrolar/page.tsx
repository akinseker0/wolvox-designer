import Link from "next/link";
import { requirePerm } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, tl } from "@/lib/format";
import { PageHead, Card, Table, Empty } from "@/components/ui";
import { BORDRO_KIND, CekSenetNav } from "../nav";

/** [WOLVOX] Çek / senet bordroları (CEK_SENET_BORDRO). */
export default async function Bordrolar({ searchParams }: { searchParams: Promise<{ q?: string; tur?: string }> }) {
  const u = await requirePerm("ceksenet.view", "ceksenet.manage");
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const tur = sp.tur && sp.tur in BORDRO_KIND ? sp.tur : "";
  const rows = await db.chequeBordro.findMany({
    where: { ...(tur ? { kind: tur } : {}), ...(q ? { OR: [{ bordroNo: { contains: q, mode: "insensitive" } }, { customer: { name: { contains: q, mode: "insensitive" } } }, { note: { contains: q, mode: "insensitive" } }] } : {}) },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }], take: 500,
    include: { customer: { select: { id: true, name: true } }, cheques: { select: { amount: true } }, movements: { select: { chequeId: true, cheque: { select: { amount: true } } } } },
  });
  return (
    <>
      <PageHead title="Çek / senet bordroları" sub="Giriş bordrosu tek cariye ait evrakları, durum bordrosu listeden toplu yapılan işlemi toplar." />
      <CekSenetNav u={u} active="/finans/cek-senet/bordrolar" />
      <Card title={`Bordrolar (${rows.length})`} right={
        <form className="inline" method="get">
          <select name="tur" defaultValue={tur}><option value="">Bütün bordrolar</option>{Object.entries(BORDRO_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <input name="q" placeholder="Bordro no, cari, açıklama" defaultValue={q} />
          <button className="btn sm">Süz</button>
        </form>
      }>
        {rows.length === 0 ? <Empty>Bordro yok.</Empty> : (
          <Table head={["Tarih", "Bordro no", "Tür", "Cari", "Evrak", <span key="t" className="r">Tutar</span>, "Açıklama"]}>
            {rows.map((b) => {
              const docs: number[] = b.kind === "DURUM" ? b.movements.map((m) => Number(m.cheque.amount)) : b.cheques.map((c) => Number(c.amount));
              return (
                <tr key={b.id}>
                  <td>{d(b.date)}</td>
                  <td><Link href={`/finans/cek-senet/bordro/${b.id}`}>{b.bordroNo}</Link></td>
                  <td>{BORDRO_KIND[b.kind] ?? b.kind}</td>
                  <td>{b.customer ? <Link href={`/musteriler/${b.customer.id}/cari`}>{b.customer.name}</Link> : "—"}</td>
                  <td>{docs.length}</td>
                  <td className="r">{tl(docs.reduce((a, x) => a + x, 0))}</td>
                  <td className="small">{b.note ?? ""}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
