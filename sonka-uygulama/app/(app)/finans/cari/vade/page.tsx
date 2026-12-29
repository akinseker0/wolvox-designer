import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { d, tl } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { CARI_KIND } from "@/lib/cari-core";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";
import { CariTabs } from "../tabs";
import { vadeList } from "./query";

/** Vadesi geçen ve yaklaşan borç / alacaklar (açık kalemler, kapama hesabıyla). */
export default async function VadeTakibi({ searchParams }: { searchParams: Promise<{ yon?: string; durum?: string; gun?: string }> }) {
  const u = await requirePerm("cari.view");
  const sp = await searchParams;
  const { rows, yon, durum, gun, names } = await vadeList(sp);
  const total = rows.reduce((a, r) => a + Math.abs(r.open), 0);
  const qs = new URLSearchParams({ yon, durum, gun: String(gun) }).toString();
  return (
    <>
      <PageHead title="Vade takibi" sub="Kapanmamış (açık) cari kalemlerin vadesi. Vade boşsa kart vadesi, o da yoksa belge tarihi esas alınır.">
        <a className="btn" href={`/finans/cari/vade/disa-aktar?${qs}`}>Excel&apos;e aktar</a>
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/cari" />
      <CariTabs active="/finans/cari/vade" />
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color={yon === "alacak" ? "red" : "orange"} label={`${durum === "gecen" ? "Vadesi geçen" : durum === "yaklasan" ? `${gun} gün içinde vadesi dolan` : "Açık"} ${yon === "alacak" ? "borç" : "alacak"}`} value={tl(total)} />
        <Stat color="blue" label="Kalem" value={String(rows.length)} />
        <Stat color="green" label="Cari" value={String(new Set(rows.map((r) => r.customerId)).size)} />
      </div>
      <Card title="Açık kalemler" right={
        <form className="inline" method="get">
          <select name="yon" defaultValue={yon}><option value="alacak">Borçlu cariler (B)</option><option value="borc">Alacaklı cariler (A)</option></select>
          <select name="durum" defaultValue={durum}><option value="gecen">Vadesi geçenler</option><option value="yaklasan">Vadesi yaklaşanlar</option><option value="hepsi">Bütün açıklar</option></select>
          <label className="f">Gün<input name="gun" type="number" min={1} max={365} defaultValue={gun} style={{ width: 70 }} /></label>
          <button className="btn sm" type="submit">Filtrele</button>
        </form>
      }>
        {rows.length === 0 ? <Empty>Bu süzgeçte açık kalem yok.</Empty> : (
          <Table sort head={["Cari", "Tarih", "Vade", "Gün", "Tür", "Belge", <span key="t" className="r">Kalem tutarı</span>, <span key="a" className="r">Açık tutar</span>, ""]}>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><Link href={`/musteriler/${r.customerId}`}>{names.get(r.customerId)?.name ?? "—"}</Link></td>
                <td>{d(r.date)}</td>
                <td>{d(r.due)}</td>
                <td className={r.days > 0 ? "neg" : ""}>{r.days > 0 ? `${r.days} gün geçti` : r.days === 0 ? "bugün" : `${-r.days} gün var`}</td>
                <td>{CARI_KIND[r.kind] ?? r.kind}</td>
                <td>{r.docNo ?? "—"}</td>
                <td className="r">{tl(Math.abs(r.amount))}</td>
                <td className="r"><b>{tl(Math.abs(r.open))}</b></td>
                <td><Link className="btn sm" href={`/musteriler/${r.customerId}/cari?durum=acik`}>Ekstre</Link></td>
              </tr>
            ))}
          </Table>
        )}
        <p className="small muted">Kapama: carinin borç satırları sonradan gelen ödemelerle eskiden yeniye kapatılır; kapanmadan kalan tutar burada görünür.</p>
      </Card>
    </>
  );
}
