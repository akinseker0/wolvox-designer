import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { tl } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { AGE_BUCKETS } from "@/lib/cari-aging";
import { PageHead, Card, SubTabs, Table, Empty } from "@/components/ui";
import { CariTabs } from "../tabs";
import { agingList } from "./query";

/** Cari yaşlandırma (Wolvox: Cari yaşlandırma raporu): açık kalemler vadesinden bu yana geçen güne göre dilimlenir. */
export default async function Yaslandirma({ searchParams }: { searchParams: Promise<{ yon?: string; tur?: string }> }) {
  const u = await requirePerm("cari.view");
  const sp = await searchParams;
  const { rows, side, tur, names } = await agingList(sp.yon, sp.tur);
  const tot = Object.fromEntries(AGE_BUCKETS.map((b) => [b.key, rows.reduce((a, r) => a + r[b.key], 0)])) as Record<string, number>;
  const all = rows.reduce((a, r) => a + r.total, 0);
  return (
    <>
      <PageHead title="Cari yaşlandırma" sub="Kapanmamış kalemler, vadesinden bugüne geçen güne göre. Vade boşsa kart vadesi, o da yoksa belge tarihi esas alınır.">
        <a className="btn" href={`/finans/cari/yaslandirma/disa-aktar?yon=${side}&tur=${tur}`}>Excel&apos;e aktar</a>
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/cari" />
      <CariTabs active="/finans/cari/yaslandirma" />
      <Card title={side === "alacak" ? "Borç yaşlandırma (cariler bize borçlu)" : "Alacak yaşlandırma (cariler bizden alacaklı)"} right={
        <form className="inline" method="get">
          <select name="yon" defaultValue={side}><option value="alacak">Borçlu cariler (B)</option><option value="borc">Alacaklı cariler (A)</option></select>
          <select name="tur" defaultValue={tur}><option value="hepsi">Bütün cariler</option><option value="musteri">Müşteriler</option><option value="tedarikci">Tedarikçiler</option><option value="personel">Personel</option></select>
          <button className="btn sm" type="submit">Filtrele</button>
        </form>
      }>
        {rows.length === 0 ? <Empty>Açık kalem yok.</Empty> : (
          <Table sort head={["Cari", ...AGE_BUCKETS.map((b) => <span key={b.key} className="r">{b.label}</span>), <span key="t" className="r">Toplam</span>]}
            foot={<tr><td><b>Toplam</b></td>{AGE_BUCKETS.map((b) => <td key={b.key} className="r"><b>{tl(tot[b.key])}</b></td>)}<td className="r"><b>{tl(all)}</b></td></tr>}>
            {rows.map((r) => (
              <tr key={r.customerId}>
                <td><Link href={`/musteriler/${r.customerId}/cari?durum=acik`}>{names.get(r.customerId) ?? "—"}</Link></td>
                {AGE_BUCKETS.map((b) => <td key={b.key} className={`r ${b.key === "older" || b.key === "d180" ? (r[b.key] ? "neg" : "") : ""}`}>{r[b.key] ? tl(r[b.key]) : "—"}</td>)}
                <td className="r"><b>{tl(r.total)}</b></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
