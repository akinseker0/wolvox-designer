import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { d, isoDate, tl } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { PageHead, Card, SubTabs, Table, Empty, F } from "@/components/ui";
import { Submit } from "@/components/client";
import { addCariVirman, deleteCariMovement } from "@/app/actions/cari";
import { CariTabs } from "../tabs";

/** Cariler arası virman (Wolvox TK_CariVirmanF): bir carinin bakiyesini diğerine aktarır. */
export default async function Virman() {
  const u = await requirePerm("cari.view");
  const manage = can(u, "cari.manage");
  const [customers, recent] = await Promise.all([
    manage ? db.customer.findMany({ where: { deletedAt: null }, select: { id: true, name: true, customerNo: true }, orderBy: { name: "asc" }, take: 5000 }) : Promise.resolve([]),
    db.accountMovement.findMany({ where: { kind: "VIRMAN" }, orderBy: { createdAt: "desc" }, take: 100, include: { customer: { select: { name: true } } } }),
  ]);
  const pairs = new Map<string, typeof recent>();
  for (const m of recent) if (m.pairId) pairs.set(m.pairId, [...(pairs.get(m.pairId) ?? []), m]);
  const opts = customers.map((c) => <option key={c.id} value={c.id}>{c.name}{c.customerNo ? ` · ${c.customerNo}` : ""}</option>);
  return (
    <>
      <PageHead title="Cari virman" sub="Bir carinin borcunu ya da alacağını başka bir cariye aktarır. İki satır aynı belge numarasıyla yazılır, birlikte geri alınır." />
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/cari" />
      <CariTabs active="/finans/cari/virman" />
      {manage ? (
        <Card title="Yeni virman">
          <form action={addCariVirman} className="form-grid">
            <input type="hidden" name="back" value="/finans/cari/virman" />
            <F label="Borçlanacak cari (B)"><select name="debitId" required defaultValue=""><option value="" disabled>Seçin</option>{opts}</select></F>
            <F label="Alacaklanacak cari (A)"><select name="creditId" required defaultValue=""><option value="" disabled>Seçin</option>{opts}</select></F>
            <F label="Tutar (₺)"><input name="amount" type="number" step="0.01" min="0.01" required /></F>
            <F label="Tarih"><input name="date" type="date" defaultValue={isoDate(new Date())} /></F>
            <F label="Belge no"><input name="docNo" placeholder="Boş bırakılırsa sayaçtan verilir" /></F>
            <F label="Açıklama"><input name="note" placeholder="Örn. borcu ortak firmaya devredildi" /></F>
            <div className="wide"><Submit className="primary">Virmanı kaydet</Submit></div>
            <p className="small muted wide">Örnek: A firmasının borcunu B firması üstlendiyse borçlanacak cari B, alacaklanacak cari A seçilir; A&apos;nın borcu kapanır, B borçlanır.</p>
          </form>
        </Card>
      ) : null}
      <Card title="Son virmanlar">
        {pairs.size === 0 ? <Empty>Virman yok.</Empty> : (
          <Table head={["Tarih", "Belge", "Borçlanan", "Alacaklanan", <span key="t" className="r">Tutar</span>, ""]}>
            {[...pairs.values()].map((p) => {
              const deb = p.find((x) => Number(x.debit) > 0), cre = p.find((x) => Number(x.credit) > 0);
              return (
                <tr key={p[0].pairId}>
                  <td>{d(p[0].date)}</td>
                  <td>{p[0].docNo ?? "—"}</td>
                  <td>{deb ? <Link href={`/musteriler/${deb.customerId}/cari`}>{deb.customer.name}</Link> : "—"}</td>
                  <td>{cre ? <Link href={`/musteriler/${cre.customerId}/cari`}>{cre.customer.name}</Link> : "—"}</td>
                  <td className="r">{tl(deb?.debit ?? cre?.credit ?? 0)}</td>
                  <td>{manage ? <form action={deleteCariMovement}><input type="hidden" name="id" value={p[0].id} /><Submit className="sm danger" confirm="Virman iki caride birden geri alınsın mı?">Geri al</Submit></form> : null}</td>
                </tr>
              );
            })}
          </Table>
        )}
      </Card>
    </>
  );
}
