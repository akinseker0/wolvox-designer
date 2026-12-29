import Link from "next/link";
import { FIN_TAB_GROUPS } from "@/lib/menu";
import { requirePerm } from "@/lib/auth";
import { d, tl } from "@/lib/format";
import { finTabs } from "@/lib/finance";
import { dateRange } from "@/lib/range";
import { CARI_KIND, cariText } from "@/lib/cari-core";
import { cariMovements, cariMonthly, docHref, KIND_GROUPS } from "@/lib/cariMovements";
import { loadGroupOptions, MAX_CODE } from "@/lib/customerGroups";
import { monthLabel } from "@/lib/salesReport";
import { db } from "@/lib/db";
import { PageHead, Card, SubTabs, Stat, Table, Empty } from "@/components/ui";
import { CariTabs } from "../tabs";

type SP = { bas?: string; bit?: string; tur?: string; kind?: string; yon?: string; q?: string; belge?: string; mgrup?: string; ok1?: string; gorunum?: string; olcu?: string };

/** [WOLVOX] Cari hareket raporu ve cari hareket analizi (aylık): bütün carilerin hareketleri, tarih aralığı ve türle süzülür. */
export default async function CariHareketleri({ searchParams }: { searchParams: Promise<SP> }) {
  const u = await requirePerm("cari.view");
  const sp = await searchParams;
  const r = dateRange(sp.bas, sp.bit);
  const f = { from: r.from, to: r.to, tur: sp.tur, kind: sp.kind, yon: sp.yon, q: sp.q, belge: sp.belge, mgrup: sp.mgrup, ok1: sp.ok1 };
  const aylik = sp.gorunum === "aylik";
  const olcu = sp.olcu === "alacak" || sp.olcu === "net" ? sp.olcu : "borc";
  const [list, month, groups] = await Promise.all([aylik ? null : cariMovements(f), aylik ? cariMonthly(f, olcu) : null, loadGroupOptions(db)]);
  const params = Object.fromEntries(Object.entries({ ...sp, bas: r.bas, bit: r.bit }).filter(([, v]) => v)) as Record<string, string>;
  const qs = (o: Record<string, string | undefined> = {}) => new URLSearchParams(Object.fromEntries(Object.entries({ ...params, ...o }).filter(([, v]) => v)) as Record<string, string>).toString();
  return (
    <>
      <PageHead title="Cari hareketleri" sub="Bütün carilerin hareketleri: faturalar, servisler, satışlar, tahsilat ve ödemeler, çek / senet, dekontlar. Tek carinin yürüyen bakiyeli dökümü için müşteri kartındaki Cari ekstre kullanılır.">
        <a className="btn" href={`/finans/cari/hareketler/disa-aktar?${qs()}`}>Excel&apos;e aktar</a>
        <a className="btn" href={`/finans/cari/hareketler/disa-aktar?${qs({ bicim: "pdf" })}`} target="_blank" rel="noreferrer">PDF</a>
      </PageHead>
      <SubTabs items={finTabs(u)} groups={FIN_TAB_GROUPS} active="/finans/cari" />
      <CariTabs active="/finans/cari/hareketler" />
      <Card>
        <form className="inline" method="get">
          <input type="hidden" name="gorunum" value={aylik ? "aylik" : ""} />
          <label className="f">Başlangıç<input type="date" name="bas" defaultValue={r.bas} /></label>
          <label className="f">Bitiş<input type="date" name="bit" defaultValue={r.bit} /></label>
          <label className="f">Cari türü<select name="tur" defaultValue={sp.tur ?? ""}><option value="">Hepsi</option><option value="musteri">Müşteriler</option><option value="tedarikci">Tedarikçiler</option><option value="personel">Personel</option></select></label>
          <label className="f">İşlem türü<select name="kind" defaultValue={sp.kind ?? ""}><option value="">Hepsi</option>{KIND_GROUPS.map(([g, ks]) => <optgroup key={g} label={g}>{ks.filter((k) => CARI_KIND[k]).map((k) => <option key={k} value={k}>{CARI_KIND[k]}</option>)}</optgroup>)}</select></label>
          <label className="f">Yön<select name="yon" defaultValue={sp.yon ?? ""}><option value="">Borç ve alacak</option><option value="borc">Yalnız borç</option><option value="alacak">Yalnız alacak</option></select></label>
          {groups.length ? <label className="f">Müşteri grubu<select name="mgrup" defaultValue={sp.mgrup ?? ""}><option value="">Hepsi</option><option value="-">Grupsuz</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.path}</option>)}</select></label> : null}
          <label className="f">Özel kod 1<input name="ok1" defaultValue={sp.ok1 ?? ""} maxLength={MAX_CODE} style={{ width: 110 }} /></label>
          <label className="f">Cari<input name="q" defaultValue={sp.q ?? ""} placeholder="Ad, telefon, no" /></label>
          <label className="f">Belge no<input name="belge" defaultValue={sp.belge ?? ""} style={{ width: 120 }} /></label>
          {aylik ? <label className="f">Değer<select name="olcu" defaultValue={olcu}><option value="borc">Borç (satış, satış faturası, ödeme)</option><option value="alacak">Alacak (tahsilat, alış faturası)</option><option value="net">Net (borç − alacak)</option></select></label> : null}
          <button className="primary">Filtrele</button>
          <Link className="btn" href={`/finans/cari/hareketler${aylik ? "?gorunum=aylik" : ""}`}>Temizle</Link>
        </form>
      </Card>
      <div className="tabs">
        <Link href={`/finans/cari/hareketler?${qs({ gorunum: undefined, olcu: undefined })}`} className={!aylik ? "on" : ""}>Hareket listesi</Link>
        <Link href={`/finans/cari/hareketler?${qs({ gorunum: "aylik" })}`} className={aylik ? "on" : ""}>Aylık analiz</Link>
      </div>

      {list ? (
        <>
          <div className="grid g3" style={{ marginBottom: 14 }}>
            <Stat color="red" label={`Borç toplamı · ${list.count} hareket`} value={tl(list.debit)} />
            <Stat color="green" label="Alacak toplamı" value={tl(list.credit)} />
            <Stat color="blue" label="Fark (borç − alacak)" value={cariText(list.debit - list.credit)} />
          </div>
          {list.byKind.length > 1 ? (
            <Card title="İşlem türüne göre">
              <Table head={["İşlem türü", <span key="a" className="r">Adet</span>, <span key="b" className="r">Borç</span>, <span key="c" className="r">Alacak</span>]}>
                {list.byKind.map((k) => <tr key={k.kind}><td><Link href={`/finans/cari/hareketler?${qs({ kind: k.kind })}`}>{k.label}</Link></td><td className="r">{k.count}</td><td className="r">{k.debit ? tl(k.debit) : ""}</td><td className="r">{k.credit ? tl(k.credit) : ""}</td></tr>)}
              </Table>
            </Card>
          ) : null}
          <Card title="Hareketler">
            {list.rows.length === 0 ? <Empty>Bu süzgeçte hareket yok.</Empty> : (
              <Table sort head={["Tarih", "Vade", "Cari", "Tür", "Belge", "Açıklama", <span key="b" className="r">Borç</span>, <span key="a" className="r">Alacak</span>]}
                foot={<tr><td colSpan={6}><b>Toplam</b>{list.count > list.rows.length ? <span className="small muted"> · ilk {list.rows.length} hareket gösteriliyor, toplamlar hepsinin</span> : null}</td><td className="r"><b>{tl(list.debit)}</b></td><td className="r"><b>{tl(list.credit)}</b></td></tr>}>
                {list.rows.map((x) => {
                  const h = docHref(x);
                  return (
                    <tr key={x.id}>
                      <td>{d(x.date)}</td>
                      <td>{x.dueDate ? d(x.dueDate) : ""}</td>
                      <td><Link href={`/musteriler/${x.customer.id}/cari`}>{x.customer.name}</Link></td>
                      <td>{x.kindLabel}</td>
                      <td>{h ? <Link href={h}>{x.docNo ?? "Belge"}</Link> : x.docNo ?? ""}</td>
                      <td>{x.note ?? ""}{x.currency !== "TRY" && (x.fxDebit || x.fxCredit) ? <div className="small muted">{(x.fxDebit || x.fxCredit)?.toLocaleString("tr-TR")} {x.currency}</div> : null}</td>
                      <td className="r">{x.debit ? tl(x.debit) : ""}</td>
                      <td className="r">{x.credit ? tl(x.credit) : ""}</td>
                    </tr>
                  );
                })}
              </Table>
            )}
            <p className="small muted">Borç: cari bize borçlandı (satış, servis, satış faturası, ödeme). Alacak: cari alacaklandı (tahsilat, alış faturası, iade).</p>
          </Card>
        </>
      ) : month ? (
        <Card title={`Aylık ${olcu === "borc" ? "borç" : olcu === "alacak" ? "alacak" : "net hareket"}`}>
          {month.tooLong ? <Empty>Aylık analiz en çok 24 ay gösterir; tarih aralığını daraltın.</Empty> : month.rows.length === 0 ? <Empty>Bu süzgeçte hareket yok.</Empty> : (
            <Table sort head={["Cari", ...month.months.map((m) => <span key={m} className="r">{monthLabel(m)}</span>), <span key="t" className="r">Toplam</span>]}
              foot={<tr><td><b>Toplam</b></td>{month.totals.map((v, i) => <td key={i} className="r"><b>{v ? tl(v) : ""}</b></td>)}<td className="r"><b>{tl(month.total)}</b></td></tr>}>
              {month.rows.map((x) => (
                <tr key={x.id}>
                  <td><Link href={`/musteriler/${x.id}/cari?bas=${r.bas}&bit=${r.bit}`}>{x.name}</Link>{x.no ? <div className="small muted">No {x.no}</div> : null}</td>
                  {x.cells.map((v, i) => <td key={i} className={`r${v < 0 ? " neg" : ""}`}>{v ? tl(v) : ""}</td>)}
                  <td className={`r${x.total < 0 ? " neg" : ""}`}><b>{tl(x.total)}</b></td>
                </tr>
              ))}
            </Table>
          )}
        </Card>
      ) : null}
    </>
  );
}
