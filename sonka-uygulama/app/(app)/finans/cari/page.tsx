import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { FEATURES } from "@/lib/features";
import { requirePerm, can } from "@/lib/auth";
import { db } from "@/lib/db";
import { tl } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { cariText, checkCari } from "@/lib/cari-core";
import { cariType } from "./query";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";
import { Submit } from "@/components/client";
import { rebuildCari } from "@/app/actions/cari";
import { CariTabs } from "./tabs";
import { cariList, type CariListQuery } from "./query";
import { KeepForm } from "@/components/keep-form";

/** Cari hesaplar (Wolvox: Cari bakiye listesi). Bakiye hareketlerin toplamıdır; burada saklanmaz. */
export default async function CariHesaplar({ searchParams }: { searchParams: Promise<{ tur?: string; q?: string; sifir?: string; kontrol?: string; yon?: string }> }) {
  const u = await requirePerm("cari.view");
  const sp = await searchParams;
  const q: CariListQuery = { tur: sp.tur, q: sp.q, sifir: sp.sifir, yon: sp.yon };
  const [{ rows, tur, yon }, check] = await Promise.all([cariList(q), sp.kontrol && u.isSuper ? checkCari(db) : null]);
  const receivable = rows.reduce((a, x) => a + Math.max(0, x.b.balance), 0);
  const payable = rows.reduce((a, x) => a + Math.max(0, -x.b.balance), 0);
  const future = rows.reduce((a, x) => a + x.b.future, 0);
  const qs = (o: Record<string, string | undefined> = {}) => new URLSearchParams(Object.entries({ tur: tur === "hepsi" ? undefined : tur, yon: yon === "hepsi" ? undefined : yon, q: sp.q?.trim() || undefined, sifir: sp.sifir, ...o }).filter(([, v]) => v) as [string, string][]).toString();
  const link = (o: Record<string, string | undefined>) => "/finans/cari?" + qs(o);
  return (
    <>
      <PageHead title="Cari hesaplar" sub="Müşteri ve tedarikçi bakiyeleri. (B) cari bize borçlu, (A) cari bizden alacaklı.">
        <a className="btn" href={`/finans/cari/disa-aktar?${qs()}`}>Excel&apos;e aktar</a>
        <a className="btn" href={`/finans/cari/disa-aktar?${qs({ bicim: "pdf" })}`} target="_blank" rel="noreferrer">PDF</a>
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/cari" />
      <CariTabs active="/finans/cari" />
      <div className="grid g3" style={{ marginBottom: 14 }}>
        <Stat color="red" label="Carilerin borcu (B)" value={tl(receivable)} />
        <Stat color="orange" label="Carilerin alacağı (A)" value={tl(payable)} />
        <Stat color="blue" label="İleri tarihli (vadesi gelmemiş)" value={cariText(future)} />
      </div>
      <Card title="Bakiyeler" right={
        <form className="inline" method="get">
          <select name="tur" defaultValue={tur}><option value="hepsi">Hepsi</option><option value="musteri">Müşteriler</option><option value="tedarikci">Tedarikçiler</option><option value="personel">Personel</option></select>
          <select name="yon" defaultValue={yon}><option value="hepsi">Borçlu ve alacaklı</option><option value="borclu">Borçlu cariler (B)</option><option value="alacakli">Alacaklı cariler (A)</option></select>
          <input name="q" placeholder="Ad / unvan" defaultValue={sp.q ?? ""} />
          <label className="chk"><input type="checkbox" name="sifir" value="1" defaultChecked={!!sp.sifir} /> Bakiyesi sıfır olanlar da</label>
          <button className="btn sm" type="submit">Filtrele</button>
        </form>
      }>
        {rows.length === 0 ? <Empty>Bakiyesi olan cari yok.</Empty> : (
          <Table stack head={["Cari", "Tür", "Telefon", <span key="b" className="r">Borç</span>, <span key="a" className="r">Alacak</span>, <span key="k" className="r">Bakiye</span>, <span key="i" className="r">İleri tarihli</span>, ""]}>
            {rows.map(({ c, b }) => (
              <tr key={c.id}>
                <td><Link href={`/musteriler/${c.id}`}>{c.name}</Link>{FEATURES.partner && c.partner ? <div className="small muted">Partner · {c.partner.name}</div> : null}</td>
                <td>{cariType(c)}</td>
                <td>{c.phone ?? "—"}</td>
                <td className="r">{tl(b.debit)}</td>
                <td className="r">{tl(b.credit)}</td>
                <td className={`r ${b.balance < 0 ? "neg" : ""}`}><b>{cariText(b.balance)}</b></td>
                <td className="r">{b.future ? cariText(b.future) : "—"}</td>
                <td><Link className="btn sm" href={`/musteriler/${c.id}/cari`}>Ekstre</Link></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {/* [2026-12-29 ekran incelemesi 35] bakım işi: günlük ekrandan çıktı, yalnız süperadmine kapalı bölüm olarak en altta */}
      {u.isSuper && can(u, "cari.manage") ? (
        <details className="card" open={!!check}>
          <summary><b>Bakım: belgelerle tutarlılık</b></summary>
          {check ? (
            check.bad ? <div className="warnbox">{check.checked} belgeden {check.bad} tanesinin cari satırları belgeyle tutmuyor. Aşağıdaki düğmeyle yeniden yazın.</div>
              : <p>{check.checked} belge kontrol edildi; hepsinin cari satırları belgeyle tutuyor.</p>
          ) : <p className="small muted">Servis, satış, {FEATURES.kiralama ? "kiralama, " : ""}proje satırları belge değiştikçe yazılır. Kontrol, kayıtlı satırları belgelerden yeniden hesaplananla karşılaştırır.</p>}
          <div className="actions">
            <Link className="btn" href={link({ kontrol: "1" })}>Kontrol et</Link>
            <KeepForm action={rebuildCari}><Submit confirm="Belgeden gelen bütün cari satırları belgelerden yeniden yazılsın mı? Elle girilen hareketlere dokunulmaz.">Belgelerden yeniden yaz</Submit></KeepForm>
          </div>
        </details>
      ) : null}
    </>
  );
}
